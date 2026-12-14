// Additional source families retain the unchanged legacy German directory validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const approvedMetadataSha256='5b48aca504f411b0785385898857f2c0df240daa0fc5305b545edf66c6c756e1';
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json'));
 const descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(sha(JSON.stringify(descriptors)),approvedMetadataSha256,'Exact reviewed additional country metadata required');
 assert.equal(descriptors.length,1);
 const records=[],urls=new Set(),ids=new Set(previousRecords.map(d=>d.id)),hashes=new Set(previousRecords.map(d=>d.textSha256));
 const landingHTML=await Promise.all(['','en/','zh/','es/'].map(prefix=>read(prefix+'index.html')));
 for(const descriptor of descriptors){
  assert.equal(descriptor.country,'US');assert.equal(descriptor.repository,'world-law-us');
  assert.equal(descriptor.catalogUrl,'https://nanalab.kr/world-law-us/catalog-shards/us-title1-pl119-154-20261214.json');
  assert.equal(descriptor.sourceFamily,'OLRC-USLM-positive-law-code-sections');assert.equal(descriptor.documents,39);
  assert.deepEqual(descriptor.languages,['ko','en','zh','es']);
  assert.deepEqual(descriptor.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});
  assert.match(descriptor.verifiedCommit,/^[a-f0-9]{40}$/);assert.match(descriptor.catalogSha256,/^[a-f0-9]{64}$/);
  let raw;
  if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,descriptor.catalogSha256+'.json'));
  else{const response=await fetch(descriptor.catalogUrl,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);assert((response.headers.get('content-type')||'').startsWith('application/json'));raw=Buffer.from(await response.arrayBuffer());}
  assert.equal(raw.length,descriptor.catalogBytes);assert.equal(sha(raw),descriptor.catalogSha256);
  const catalog=JSON.parse(raw.toString('utf8'));
  assert.equal(catalog.repository,'world-law-us');assert.equal(catalog.country,'US');assert.equal(catalog.totalDocuments,39);assert.equal(catalog.distinctCodeSections,39);
  assert.equal(catalog.officialRelease,'Online@119-154');assert.equal(catalog.documents.length,39);assert.equal(sha(JSON.stringify(catalog.documents)),descriptor.recordsSha256);
  const ownIdentifiers=new Set(),bodyHashes=new Set();let bodyCharacters=0;
  for(const d of catalog.documents){
   assert.equal(d.country,'US');assert.equal(d.repository,'world-law-us');assert.equal(d.kind,'statutory-code-section');assert.equal(d.documentLanguage,'en');assert.equal(d.codeTitle,1);
   assert(!ids.has(d.id));ids.add(d.id);assert(!hashes.has(d.textSha256));hashes.add(d.textSha256);
   assert.match(d.id,/^us-usc-t1-s[0-9a-z]+-pl119-154-0a8058de6a64$/);assert.equal(d.sourceIdentifier,'/us/usc/t1/s'+d.sectionNumber);
   assert(!ownIdentifiers.has(d.sourceIdentifier));ownIdentifiers.add(d.sourceIdentifier);
   assert(!bodyHashes.has(d.retainedStatutoryBodySha256));bodyHashes.add(d.retainedStatutoryBodySha256);
   assert.equal(d.sourcePage,'https://uscode.house.gov/us/usc/119-154/t1/s'+d.sectionNumber+'/');
   assert.equal(d.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc01@119-154.zip');
   assert.equal(d.sourceSha256,'0a8058de6a64014bbd16d68e3c697b15b1c6b527e8551cb49d1a445820f3853e');
   assert.equal(d.archiveSha256,'593a431a056d7269bb488e956953993a2c21965bb11a74bf17488bb74601c36c');
   assert.equal(d.sourceReleaseIdentifier,'Online@119-154');assert.equal(d.revisionIdentifier,'Online@119-154');assert.equal(d.releasePointDate,'2026-12-02');
   assert.equal(d.sourceXMLCreatedMetadata,'2026-09-09T11:00:02');assert(d.retrievedAt.startsWith('2026-12-14T00:54:36'));
   assert.equal(d.effectiveDate,null);assert.equal(d.originalExecutionDate,null);assert.equal(d.currentLegalForceCertified,false);assert.equal(d.authoritativePromulgatedOriginal,false);
   assert.equal(d.positiveLawTitleMetadataObserved,true);assert.equal(d.machineTranslation,false);assert.equal(d.officialSourceExcerpt,false);
   assert.equal(d.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.sourceIdentifier,d.sourceIdentifier);assert.equal(d.sourceReuseReview.retainedBodyOnlyApproved,true);
   assert.equal(d.structuredRendering.renderer,'uslm-section-text-v1');assert(d.projection.retainedLeaves>0);assert(d.projection.omittedSubtrees>0);assert(d.retainedStatutoryBodyNonWhitespaceCharacters>0);
   assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-us/'+d.localPath);
   for(const html of landingHTML){assert.equal(html.split('href="'+d.canonicalUrl+'"').length-1,1);assert(html.includes('id="country-US-directory"'));}
   bodyCharacters+=d.retainedStatutoryBodyNonWhitespaceCharacters;urls.add(d.canonicalUrl);records.push(d);
  }
  assert.equal(ownIdentifiers.size,39);assert.equal(bodyCharacters,31307);
  for(const prefix of ['','en/','zh/','es/'])urls.add('https://nanalab.kr/world-law-us/'+prefix);
  urls.add('https://nanalab.kr/world-law-us/sitemap.xml');
 }
 assert.equal(records.length,39);assert.equal(urls.size,44);
 assert.equal(pub.additionalVerifiedDirectoryDocuments,39);assert.equal(pub.additionalVerifiedDirectoryStatutoryCharacters,31307);
 const status=JSON.parse(await read('publisher-status.json'));
 assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);assert.equal(status.additionalVerifiedDirectoryDocuments,39);
 return {records,urls,count:39,sourceSectionUnit:'U.S.Code section,not39wholeActs'};
}
