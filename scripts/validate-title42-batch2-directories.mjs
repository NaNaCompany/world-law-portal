// Exact source-pinned Title42 batch; all earlier validators remain unchanged.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const EXACT={"source":"428aa794042c8858cf411345128a51176dc932586fd80f49b66ba53325fb5e53","archive":"0727cf35d5ef5f6520b1c15f3bdb70c9feb9b17eb12f37b36be67c566948423f","catalog":"0cc532dd0a0ee4b23968c7edeee6d5175923f45e7cb6bd10729b5bf1a2de219c","catalogBytes":18694300,"descriptorPin":"c2d1cea5e420cc4b906880375e73f9697883986aebb4f57b3a2a00c7e461a6be","commit":"33ad0b6e876df87921fce8ca9c5dbf59e1764749"};
const BASE='https://nanalab.kr/world-law-us-07/',REL='source-releases/us-title42-pl119-154-20261216-batch2/';
async function entity(url,digest,bytes,json=false){
 let raw;
 if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,digest+(json?'.json':'.entity')));
 else{const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(r.status,200);raw=Buffer.from(await r.arrayBuffer());}
 assert.equal(raw.length,bytes);assert.equal(sha(raw),digest);return raw;
}
function links(html){return [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(x=>x[1].replaceAll('&amp;','&'));}
export async function validateTitle42Batch2Directories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json'));const ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,1);assert.equal(sha(JSON.stringify(ds)),EXACT.descriptorPin);assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);const d=ds[0];
 assert.equal(d.repository,'world-law-us-07');assert.equal(d.country,'US');assert.equal(d.verifiedCommit,EXACT.commit);assert.equal(d.documents,939);assert.equal(d.catalogSha256,EXACT.catalog);assert.equal(d.catalogBytes,EXACT.catalogBytes);assert.equal(d.sourceFamily,'OLRC-USLM-nonpositive-law-code-sections');
 assert.deepEqual(d.languages,['ko','en','zh','es']);assert.deepEqual(d.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});assert.equal(d.immutableReleaseBase,BASE+REL);assert.equal(d.directorySitemapURLs,944);assert.equal(d.directorySourceSnapshots,939);
 const raw=await entity(d.catalogUrl,d.catalogSha256,d.catalogBytes,true),c=JSON.parse(raw);assert.equal(c.repository,d.repository);assert.equal(c.totalDocuments,939);assert.equal(c.documents.length,939);assert.equal(sha(JSON.stringify(c.documents)),d.recordsSha256);
 const ownReview=JSON.parse(await entity(d.publicSourceReviewURL,d.publicSourceReviewSha256,d.publicSourceReviewBytes,true));assert(ownReview.passed);assert.equal(ownReview.privateSourcesProjected,939);assert.equal(ownReview.negativeCasesRejected,9390);assert.equal(ownReview.normativeMedia,0);assert.equal(ownReview.sourceXMLSha256,EXACT.source);assert.equal(ownReview.rawArchiveCopied,false);assert.equal(ownReview.expandedXMLCopied,false);
 const directories={};const rootHTML=await Promise.all(['','en/','zh/','es/'].map(x=>read(x+'index.html')));
 for(const lang of d.languages){
  const v=d.directoryHTMLPages[lang];assert.equal(v.path,REL+d.languagePaths[lang]+'index.html');const html=(await entity(BASE+v.path,v.sha256,v.bytes)).toString();
  directories[lang]=links(html);assert(html.includes('data-immutable-source-release="us-title42-pl119-154-20261216-batch2"'));
  const root=rootHTML[d.languages.indexOf(lang)];assert(root.includes('id="us-title42-batch2-directory"'));assert(links(root).includes(BASE+REL+d.languagePaths[lang]));
  for(const token of ['G-2ZYSF0173P','GTM-NV2WWQXB','9f3423bb0d034d91bbe1a12afeff2429','ca-pub-9767176956440077','https://nanalab.kr/src_cdn/banner/astra.js','googletagmanager.com/ns.html?id=GTM-NV2WWQXB','data-nana-local-guard'])assert(html.includes(token));
 }
 const ids=new Set(previousRecords.map(x=>x.id)),oldSources=new Set(previousRecords.map(x=>x.sourceIdentifier)),oldHashes=new Set(previousRecords.flatMap(x=>[x.retainedStatutoryBodySha256,x.textSha256]).filter(Boolean));const keys=new Set(),sources=new Set(),hashes=new Set(),urls=new Set();let chars=0,leaves=0,omissions=0,aliases=0;
 for(const x of c.documents){
  assert.equal(x.country,'US');assert.equal(x.repository,'world-law-us-07');assert.equal(x.kind,'statutory-code-section');assert.equal(x.documentLanguage,'en');assert.equal(x.machineTranslation,false);assert.equal(x.codeTitle,42);assert.equal(x.sourceIdentifier,'/us/usc/t42/s'+x.sectionNumber);
  assert(!ids.has(x.id));ids.add(x.id);assert(!oldSources.has(x.sourceIdentifier));assert(!oldHashes.has(x.retainedStatutoryBodySha256));assert(!keys.has(x.sourceSnapshotIdentityKey));keys.add(x.sourceSnapshotIdentityKey);assert(!sources.has(x.sourceIdentifier));sources.add(x.sourceIdentifier);assert(!hashes.has(x.retainedStatutoryBodySha256));hashes.add(x.retainedStatutoryBodySha256);
  assert.equal(x.sourceSha256,EXACT.source);assert.equal(x.archiveSha256,EXACT.archive);assert.equal(x.sourceReleaseIdentifier,'Online@119-154');assert.equal(x.revisionIdentifier,'Online@119-154');assert.equal(x.sourceXMLCreatedMetadata,'2026-11-27T09:23:31');assert.equal(x.releasePointDate,'2026-12-02');assert.equal(x.effectiveDate,null);assert.equal(x.originalExecutionDate,null);assert.equal(x.currentLegalForceCertified,false);assert.equal(x.authoritativePromulgatedOriginal,false);assert.equal(x.positiveLawTitleMetadataObserved,false);assert.equal(x.titleEnactedAsWholeAsserted,false);assert.equal(x.sourceTitleCodificationReview.nonPositiveCompilation,true);assert.equal(x.sourceTitleCodificationReview.titleEnactedAsWholeAsserted,false);
  assert.equal(x.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(x.sourceReuseReview.retainedBodyOnlyApproved,true);assert.equal(x.sourceReuseReview.privateWorksOrRawArchiveLicensed,false);assert(x.sourceCredit);assert.equal(x.ownSourceCreditAbsent,false);assert.equal(x.originalSourceCreditInventedOrRestored,false);assert.equal(x.officialSourceExcerpt,false);assert.deepEqual(x.sourceExcerptMediaReasons,[]);assert.equal(x.sourcePreexistingOmission,null);assert.equal(x.sameWordingDifferentContext,null);assert.equal(x.crossExistingSameWordingDifferentContext,null);
  assert.equal(x.structuredRendering.renderer,'uslm-section-text-v42-title42-batch2');assert.equal(x.localPath,'world-laws/'+x.id+'.html');assert.equal(x.canonicalUrl,BASE+x.localPath);assert.equal(x.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc42@119-154.zip');assert(x.sourcePage.startsWith('https://uscode.house.gov/us/usc/119-154/t42/s'));
  assert(x.omissions.every(o=>!['table','figure','formula'].includes(o.reason)));assert.equal(x.omissions.length,x.projection.omittedSubtrees);assert.equal(x.sourceContext[0].sourceIdentifier,'/us/usc/t42');
  if(x.officialIndexAddressAlias){aliases++;assert.equal(x.officialIndexAddressAlias.originalSourceIdentifier,x.sourceIdentifier);assert.equal(x.officialIndexAddressAlias.originalPrintedNumber,x.sectionNumber);assert.equal(x.officialIndexAddressAlias.officialURL,x.sourcePage);}
  for(const a of Object.values(directories))assert.equal(a.filter(u=>u===x.canonicalUrl).length,1);
  chars+=x.retainedStatutoryBodyNonWhitespaceCharacters;leaves+=x.projection.retainedLeaves;omissions+=x.omissions.length;urls.add(x.canonicalUrl);
 }
 assert.equal(keys.size,939);assert.equal(sources.size,939);assert.equal(hashes.size,939);assert.equal(chars,4224991);assert.equal(leaves,112255);assert.equal(omissions,2166);assert.equal(aliases,508);
 const xml=(await entity(d.directorySitemapURL,d.directorySitemapSha256,d.directorySitemapBytes)).toString();const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]),expected=new Set(c.documents.map(x=>x.canonicalUrl));for(const lang of d.languages)expected.add(BASE+REL+d.languagePaths[lang]);expected.add(BASE+REL+'license/');assert.equal(locs.length,944);assert.equal(new Set(locs).size,944);assert.deepEqual(new Set(locs),expected);for(const u of expected)urls.add(u);urls.add(d.directorySitemapURL);assert.equal(urls.size,945);
 for(const a of [pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,939);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,4224991);assert.equal(a.additionalVerifiedDirectorySourcePackages,1);}
 return {records:c.documents,urls,count:939,codeSectionSnapshots:939,compiledActSections:0,federalCourtRules:0,sourceSectionUnit:'939 verified original English Title42 Code sections;partial title collection,not wholeActs or a certification of present force.'};
}
