// Distinct nonpositive Title6 compilation family;previous positive-law guards remain unchanged.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const FAMILY='OLRC-USLM-nonpositive-law-code-sections';
export async function validateTitle6Directories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,1);assert.equal(sha(JSON.stringify(descriptors)),'a5d863aae8b1c1a0cb582b05791abab47ed217e54873abf99701114a39e80c4c');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 const dsc=descriptors[0];assert.equal(dsc.repository,'world-law-us');assert.equal(dsc.country,'US');assert.equal(dsc.sourceFamily,FAMILY);assert.equal(dsc.documents,552);assert.match(dsc.verifiedCommit,/^[a-f0-9]{40}$/);
 assert.equal(dsc.catalogUrl,'https://nanalab.kr/world-law-us/catalog-shards/us-title6-pl119-154-20261214.json');assert.equal(dsc.catalogSha256,'188b9f05374963b814ec16e37ec949c6d4600b5eb003fde8b20769fb1d4d891c');assert.equal(dsc.catalogBytes,5306487);
 assert.deepEqual(dsc.languages,['ko','en','zh','es']);assert.deepEqual(dsc.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});
 let raw;if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,dsc.catalogSha256+'.json'));
 else{const response=await fetch(dsc.catalogUrl,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);assert((response.headers.get('content-type')||'').startsWith('application/json'));raw=Buffer.from(await response.arrayBuffer());}
 assert.equal(raw.length,dsc.catalogBytes);assert.equal(sha(raw),dsc.catalogSha256);const catalog=JSON.parse(raw.toString('utf8'));
 assert.equal(catalog.repository,'world-law-us');assert.equal(catalog.country,'US');assert.equal(catalog.sourceFamily,FAMILY);assert.equal(catalog.officialRelease,'Online@119-154');assert.equal(catalog.totalDocuments,552);assert.equal(catalog.distinctCodeSections,552);assert.equal(catalog.distinctRetainedBodyHashes,552);assert.equal(catalog.documents.length,552);assert.equal(sha(JSON.stringify(catalog.documents)),dsc.recordsSha256);
 const landings=await Promise.all(['','en/','zh/','es/'].map(p=>read(p+'index.html'))),priorIDs=new Set(previousRecords.map(d=>d.id)),priorBodies=new Set(previousRecords.map(d=>d.retainedStatutoryBodySha256||d.textSha256)),priorSources=new Set(previousRecords.map(d=>d.sourceIdentifier));
 const ids=new Set(),keys=new Set(),sources=new Set(),bodies=new Set(),urls=new Set(),records=[],aliases=[];let characters=0,leaves=0,omissions=0;
 for(const d of catalog.documents){
  assert.equal(d.country,'US');assert.equal(d.repository,'world-law-us');assert.equal(d.kind,'statutory-code-section');assert.equal(d.documentLanguage,'en');assert.equal(d.codeTitle,6);assert.equal(d.machineTranslation,false);
  assert(!priorIDs.has(d.id)&&!ids.has(d.id));assert(!priorSources.has(d.sourceIdentifier)&&!sources.has(d.sourceIdentifier));assert(!priorBodies.has(d.retainedStatutoryBodySha256)&&!bodies.has(d.retainedStatutoryBodySha256));ids.add(d.id);sources.add(d.sourceIdentifier);bodies.add(d.retainedStatutoryBodySha256);
  assert.match(d.id,/^us-usc-t6-s[0-9]+[a-z0-9]*(?:-[0-9]+)?-pl119-154-bd0b8e043015$/);const route=d.id.slice('us-usc-t6-'.length).split('-pl119')[0];assert.equal(d.sourcePage,'https://uscode.house.gov/us/usc/119-154/t6/'+route+'/');assert.equal(d.sourceIdentifier,'/us/usc/t6/s'+d.sectionNumber);
  assert.equal(d.sourceSnapshotIdentityKey,d.sourceIdentifier+'|'+d.sourceSectionXMLSha256);assert(!keys.has(d.sourceSnapshotIdentityKey));keys.add(d.sourceSnapshotIdentityKey);
  assert.equal(d.sourceSha256,'bd0b8e0430158c7dadbfa3e80e25a5e3326683842c884ffa63de5565047a0997');assert.equal(d.archiveSha256,'c30ee36f90fe6e4c4fe8278181dd0b64a3e7e67a3554764ec21fcd1f9930ec79');assert.equal(d.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc06@119-154.zip');
  assert.equal(d.sourceReleaseIdentifier,'Online@119-154');assert.equal(d.revisionIdentifier,'Online@119-154');assert.equal(d.releasePointDate,'2026-12-02');assert.equal(d.sourceXMLCreatedMetadata,'2026-09-09T11:00:14');assert(d.retrievedAt.startsWith('2026-12-14T03:52:28'));
  assert.equal(d.positiveLawTitleMetadataObserved,false);assert.equal(d.authoritativePromulgatedOriginal,false);assert.equal(d.currentLegalForceCertified,false);assert.equal(d.effectiveDate,null);assert.equal(d.originalExecutionDate,null);
  assert.equal(d.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(d.sourceReuseReview.retainedBodyOnlyApproved,true);assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.sourceIdentifier,d.sourceIdentifier);assert(d.sourceCredit&&d.sourceContext.length);assert.equal(d.sourceContext[0].sourceIdentifier,'/us/usc/t6');
  assert.equal(d.structuredRendering.renderer,'uslm-section-text-v4-title6');assert(d.projection.retainedLeaves>0&&d.projection.omittedSubtrees>0&&d.retainedStatutoryBodyNonWhitespaceCharacters>0);assert.equal(d.officialSourceExcerpt,false);assert.equal(d.sameNumberedSeparateEnactment,false);assert.equal(d.sameWordingDifferentContext,null);assert.equal(d.retainedInlineFactualRepealNotices.length,0);assert.equal(d.omissions.filter(o=>o.reason==='table').length,0);assert(d.versionLabel.includes('non-positive-law Title 6 compilation'));
  if(d.officialIndexAddressAlias){const a=d.officialIndexAddressAlias;assert.equal(a.sourceSnapshotIdentityKey,d.sourceSnapshotIdentityKey);assert.equal(a.sourceIdentifierUnchanged,d.sourceIdentifier);assert.equal(a.officialURL,d.sourcePage);aliases.push(d.sourceIdentifier);}else assert.equal(route,'s'+d.sectionNumber);
  assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-us/'+d.localPath);for(const html of landings){assert.equal(html.split('href="'+d.canonicalUrl+'"').length-1,1);assert(html.includes('id="country-US-directory"'));}
  characters+=d.retainedStatutoryBodyNonWhitespaceCharacters;leaves+=d.projection.retainedLeaves;omissions+=d.projection.omittedSubtrees;urls.add(d.canonicalUrl);records.push(d);
 }
 assert.equal(ids.size,552);assert.equal(keys.size,552);assert.equal(sources.size,552);assert.equal(bodies.size,552);assert.equal(characters,1526851);assert.equal(leaves,50071);assert.equal(omissions,1105);assert.deepEqual(aliases.sort(),['/us/usc/t6/s124h–1','/us/usc/t6/s124m–1','/us/usc/t6/s124n–1','/us/usc/t6/s321o–1'].sort());
 for(const prefix of['','en/','zh/','es/'])urls.add('https://nanalab.kr/world-law-us/'+prefix);urls.add('https://nanalab.kr/world-law-us/sitemap.xml');assert.equal(urls.size,557);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,552);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,1526851);assert.equal(actual.additionalVerifiedDirectorySourcePackages,1);}
 return {records,urls,count:552,sourceSectionUnit:'original nonpositive code compilation section snapshots,not552wholeActs'};
}
