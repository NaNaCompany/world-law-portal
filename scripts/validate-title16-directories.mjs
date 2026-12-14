// Pin immutable source-release discovery; preserve every historical parent guard.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const BASE='https://nanalab.kr/world-law-us-03/';
const RELEASE='source-releases/us-title16-pl119-154-20261214/';
const EXACT={records:4461,hashes:4432,chars:7975242,leaves:205285,omissions:8451,aliases:1361,source:'e99bf7d830263e4e1e306bf926ba2174ec486da60e74954a0e4f663f3fc233cc',archive:'edc18a1b643b3c3f823c4bf853dbe67911314817a716188b304b18441635ca33',created:'2026-12-07T09:57:42',catalog:'15d3d1d5e8ed9544ff213efc145406ccdb4eac3600fc3ceaa206598051cc82bf',catalogBytes:47159442,review:'49c9e4602fd516984ab35d1ef2f72603ef6a3f82e7fc8bca3c2f81ca824d06b4',renderer:'uslm-section-text-v15-title16'};
async function entity(url,digest,bytes){
 let raw;
 if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,digest+(url.endsWith('.json')?'.json':'.entity')));
 else{const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);raw=Buffer.from(await response.arrayBuffer());}
 assert.equal(raw.length,bytes);assert.equal(sha(raw),digest);return raw;
}
export async function validateTitle16Directories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,1);assert.equal(sha(JSON.stringify(descriptors)),'42f7cf8770bcb32140e1a10c575c39f9c0d0f7712a7a2be120eb9c89d3bac2c0');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);const s=descriptors[0];
 assert.equal(s.repository,'world-law-us-03');assert.equal(s.country,'US');assert.equal(s.sourceFamily,'OLRC-USLM-nonpositive-law-code-sections');assert.equal(s.documents,4461);assert.equal(s.verifiedCommit,'885d47dd729c75b010facf2c12befb48a87ed79a');
 assert.equal(s.catalogUrl,BASE+'catalog-shards/us-title16-pl119-154-20261214.json');assert.equal(s.catalogSha256,EXACT.catalog);assert.equal(s.catalogBytes,EXACT.catalogBytes);assert.equal(s.sourceReviewSha256,EXACT.review);
 assert.equal(s.rootDiscoveryMode,'immutable-release-directory');assert.equal(s.immutableReleaseBase,BASE+RELEASE);assert.equal(s.directorySourceSnapshots,4461);assert.equal(s.directorySitemapURLs,4465);assert.equal(s.directorySitemapURL,BASE+RELEASE+'sitemap.xml');
 assert.deepEqual(s.languages,['ko','en','zh','es']);assert.deepEqual(s.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});
 const raw=await entity(s.catalogUrl,s.catalogSha256,s.catalogBytes),catalog=JSON.parse(raw);
 assert.equal(catalog.repository,s.repository);assert.equal(catalog.sourceFamily,s.sourceFamily);assert.equal(catalog.officialRelease,'Online@119-154');assert.equal(catalog.totalDocuments,4461);assert.equal(catalog.distinctCodeSections,4461);assert.equal(catalog.distinctRetainedBodyHashes,4432);assert.equal(catalog.documents.length,4461);assert.equal(sha(JSON.stringify(catalog.documents)),s.recordsSha256);
 const oldIDs=new Set(previousRecords.map(d=>d.id)),oldSources=new Set(previousRecords.map(d=>d.sourceIdentifier)),oldHashes=new Map();
 for(const d of previousRecords){const h=d.retainedStatutoryBodySha256;if(h){if(!oldHashes.has(h))oldHashes.set(h,[]);oldHashes.get(h).push(d);}}
 const ids=new Set(),sources=new Set(),keys=new Set(),groups=new Map(),urls=new Set(),directories={};
 let chars=0,leaves=0,omissions=0,aliases=0,partial=0,tables=0,factualFields=0,repealReferences=0,inlineReferences=0,cross=0,sameEnactment=0;const crossHashes=new Set();
 for(const lang of s.languages){
  const e=s.directoryHTMLPages[lang],prefix=s.languagePaths[lang];assert.equal(e.path,RELEASE+prefix+'index.html');const url=BASE+RELEASE+prefix;
  const html=(await entity(url,e.sha256,e.bytes)).toString('utf8');assert(html.includes('data-immutable-source-release="us-title16-pl119-154-20261214"'));
  const hrefs=new Map();for(const m of html.matchAll(/href="([^"]+)"/g))hrefs.set(m[1],(hrefs.get(m[1])||0)+1);directories[lang]=hrefs;urls.add(url);
  const parent=await read(prefix+'index.html'),matches=[...parent.matchAll(/<div id="us-title16-directory">([\s\S]*?)<\/div>/g)];assert.equal(matches.length,1);
  assert.equal(matches[0][1].split('href="'+url+'"').length-1,1);assert.equal(matches[0][1].split('href="'+s.directorySitemapURL+'"').length-1,1);assert(matches[0][1].includes('Title 16'));assert(!matches[0][1].includes('href="'+BASE+'world-laws/'));
 }
 for(const d of catalog.documents){
  assert.equal(d.country,'US');assert.equal(d.repository,'world-law-us-03');assert.equal(d.kind,'statutory-code-section');assert.equal(d.documentLanguage,'en');assert.equal(d.codeTitle,16);assert.equal(d.machineTranslation,false);
  assert(!oldIDs.has(d.id)&&!ids.has(d.id));assert(!oldSources.has(d.sourceIdentifier)&&!sources.has(d.sourceIdentifier));assert(!keys.has(d.sourceSnapshotIdentityKey));ids.add(d.id);sources.add(d.sourceIdentifier);keys.add(d.sourceSnapshotIdentityKey);
  assert.match(d.id,/^us-usc-t16-s[0-9][a-z0-9]*(?:-[a-z0-9]+)*-pl119-154-e99bf7d83026$/);const route=d.id.slice('us-usc-t16-'.length).split('-pl119')[0];assert.equal(d.sourcePage,'https://uscode.house.gov/us/usc/119-154/t16/'+route+'/');assert.equal(d.sourceIdentifier,'/us/usc/t16/s'+d.sectionNumber);assert.equal(d.sourceSnapshotIdentityKey,d.sourceIdentifier+'|'+d.sourceSectionXMLSha256);
  assert.equal(d.sourceSha256,EXACT.source);assert.equal(d.archiveSha256,EXACT.archive);assert.equal(d.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc16@119-154.zip');assert.equal(d.sourceXMLCreatedMetadata,EXACT.created);assert.equal(d.sourceReleaseIdentifier,'Online@119-154');assert.equal(d.revisionIdentifier,'Online@119-154');assert.equal(d.releasePointDate,'2026-12-02');
  assert.equal(d.positiveLawTitleMetadataObserved,false);assert.equal(d.authoritativePromulgatedOriginal,false);assert.equal(d.currentLegalForceCertified,false);assert.equal(d.effectiveDate,null);assert.equal(d.originalExecutionDate,null);assert(d.sourceCredit);assert.equal(d.sourceContext[0].sourceIdentifier,'/us/usc/t16');
  assert.equal(d.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(d.sourceReuseReview.retainedBodyOnlyApproved,true);assert.equal(d.sourceReuseReview.standardReferenceDataOrPrivateWorksLicensed,false);assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.sourceIdentifier,d.sourceIdentifier);assert.equal(d.structuredRendering.renderer,EXACT.renderer);assert(d.versionLabel.includes('non-positive-law Title 16 compilation'));assert.equal(d.sameNumberedSeparateEnactment,false);assert.equal(d.retainedEmptyRepealedSubdivisionLabels.length,0);
  const media=d.omissions.filter(o=>['table','figure','formula'].includes(o.reason));assert(media.every(o=>o.reason==='table'));assert.equal(d.officialSourceExcerpt,media.length>0);assert.deepEqual(d.sourceExcerptMediaReasons,media.length?['table']:[]);tables+=media.length;
  if(media.length){partial++;assert(d.versionLabel.includes('PARTIAL REPRODUCTION')&&d.sourceExcerptReason.includes('tables'));}
  if(d.officialIndexAddressAlias){assert.equal(d.officialIndexAddressAlias.sourceSnapshotIdentityKey,d.sourceSnapshotIdentityKey);assert.equal(d.officialIndexAddressAlias.officialURL,d.sourcePage);assert.equal(d.officialIndexAddressAlias.sourceIdentifierUnchanged,d.sourceIdentifier);aliases++;}else assert.equal(route,'s'+d.sectionNumber);
  factualFields+=d.retainedInlineFactualRepealNotices.length;
  for(const mapping of d.officialSourceCitationPresentationMappings){
   if(mapping.factualRepealPrefix){repealReferences++;assert(mapping.factualFieldXPath&&mapping.factualFieldXMLSha256);}
   else{inlineReferences++;assert.equal(d.sourceIdentifier,'/us/usc/t16/s1169a');assert.equal(mapping.comparisonKind,'bracketed-act-identifier-reference');assert.equal(mapping.sourceXPath,'/section/subsection[1]/paragraph[1]/content[1]/ref[4]');assert.equal(mapping.sourceRefHref,'/us/pl/89/702');assert.equal(mapping.sourceRefXMLSha256,'4e9ebda995bff14f4bf77d222a3da9be3115b22605c19a83a0ebefe642c705ae');assert.equal(mapping.sourceParentXMLSha256,'8c0646104516e991dd5fe1ae0bee011c6cab8d220f785218385fde93fef74fcb');assert.equal(mapping.sourceCitationToken,'Pub. L. 89–702');assert.equal(mapping.originalBracketBoundariesVerified,true);assert.equal(mapping.parentOrOperativeTextReclassified,false);}
  }
  if(d.sourceIdentifier==='/us/usc/t16/s1169a'){assert.equal(d.retainedInlineFactualActIdentifierReferences.length,1);assert.equal(d.retainedInlineFactualActIdentifierReferences[0].factualRepealPrefix,false);}else assert.deepEqual(d.retainedInlineFactualActIdentifierReferences,[]);
  const previous=oldHashes.get(d.retainedStatutoryBodySha256)||[];
  if(previous.length){
   cross++;crossHashes.add(d.retainedStatutoryBodySha256);const c=d.crossExistingSameWordingDifferentContext;assert.equal(c.newUniqueWordingAsserted,false);assert.equal(c.independentNewEnactmentAsserted,false);assert.deepEqual(c.previousSources.map(r=>r.id).sort(),previous.map(r=>r.id).sort());
   for(const peer of c.previousSources){const old=previous.find(r=>r.id===peer.id);assert.equal(peer.sourceIdentifier,old.sourceIdentifier);assert.equal(peer.canonicalUrl,old.canonicalUrl);assert.equal(peer.sourceCredit,old.sourceCredit);assert.deepEqual(peer.sourceContext,old.sourceContext);}
   if(d.sourceIdentifier==='/us/usc/t16/s478a'){sameEnactment++;assert.equal(c.contextClassification,'same-enactment-different-code-classification');assert.equal(previous.length,1);assert.equal(previous[0].sourceIdentifier,'/us/usc/t7/s1012a');assert.equal(d.sourceCredit,previous[0].sourceCredit);}else assert.equal(c.contextClassification,'same-wording-different-statutory-context');
  }else assert.equal(d.crossExistingSameWordingDifferentContext,null);
  assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,BASE+d.localPath);for(const hrefs of Object.values(directories))assert.equal(hrefs.get(d.canonicalUrl),1);
  if(!groups.has(d.retainedStatutoryBodySha256))groups.set(d.retainedStatutoryBodySha256,[]);groups.get(d.retainedStatutoryBodySha256).push(d);chars+=d.retainedStatutoryBodyNonWhitespaceCharacters;leaves+=d.projection.retainedLeaves;omissions+=d.projection.omittedSubtrees;urls.add(d.canonicalUrl);
 }
 assert.equal(ids.size,4461);assert.equal(sources.size,4461);assert.equal(keys.size,4461);assert.equal(groups.size,4432);assert.equal(chars,7975242);assert.equal(leaves,205285);assert.equal(omissions,8451);assert.equal(aliases,1361);assert.equal(partial,5);assert.equal(tables,13);assert.equal(factualFields,15);assert.equal(repealReferences,15);assert.equal(inlineReferences,1);assert.equal(cross,17);assert.equal(crossHashes.size,10);assert.equal(sameEnactment,1);
 const repeated=[...groups.values()].filter(rows=>rows.length>1);assert.equal(repeated.length,15);assert.equal(repeated.reduce((n,rows)=>n+rows.length,0),44);
 for(const [hash,rows] of groups)for(const d of rows){
  if(rows.length===1)assert.equal(d.sameWordingDifferentContext,null);
  else{const c=d.sameWordingDifferentContext;assert.equal(c.bodySha256,hash);assert.equal(c.distinctStatutoryContextsVerified,true);assert.equal(c.newUniqueWordingAsserted,false);assert.deepEqual([...c.peerIDs].sort(),rows.filter(r=>r.id!==d.id).map(r=>r.id).sort());}
 }
 const sitemap=(await entity(s.directorySitemapURL,s.directorySitemapSha256,s.directorySitemapBytes)).toString('utf8');assert(sitemap.includes('http://www.sitemaps.org/schemas/sitemap/0.9'));const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.equal(locs.length,4465);assert.equal(new Set(locs).size,4465);
 const expected=new Set(catalog.documents.map(d=>d.canonicalUrl));for(const lang of s.languages)expected.add(BASE+RELEASE+s.languagePaths[lang]);assert.equal(expected.size,4465);assert.deepEqual(new Set(locs),expected);urls.add(s.directorySitemapURL);assert.equal(urls.size,4466);
 for(const a of [pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,4461);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,7975242);assert.equal(a.additionalVerifiedDirectorySourcePackages,1);}
 return {records:catalog.documents,urls,count:4461,sourceSectionUnit:'Original non-positive-law code snapshots, not whole Acts. Same legislative credits classified in two titles are not independent enactments; immutable source-release discovery.'};
}
