// Additional source families retain the unchanged legacy German directory validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const approvedMetadataSha256='260792614166fde3832bafc5665e8887fc4f89038449212fcfc3e6a2acb29d5c';
export async function validateTitle4Directories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json'));
 const descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(sha(JSON.stringify(descriptors)),approvedMetadataSha256,'Exact reviewed additional country metadata required');
 assert.equal(descriptors.length,1);
 const records=[],urls=new Set(),ids=new Set(previousRecords.map(d=>d.id)),hashes=new Set(previousRecords.map(d=>d.textSha256));
 const landingHTML=await Promise.all(['','en/','zh/','es/'].map(prefix=>read(prefix+'index.html')));
 for(const descriptor of descriptors){
  assert.equal(descriptor.country,'US');assert.equal(descriptor.repository,'world-law-us');
  assert.equal(descriptor.catalogUrl,'https://nanalab.kr/world-law-us/catalog-shards/us-title4-pl119-154-20261214.json');
  assert.equal(descriptor.sourceFamily,'OLRC-USLM-positive-law-code-sections');assert.equal(descriptor.documents,47);
  assert.deepEqual(descriptor.languages,['ko','en','zh','es']);
  assert.deepEqual(descriptor.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});
  assert.match(descriptor.verifiedCommit,/^[a-f0-9]{40}$/);assert.match(descriptor.catalogSha256,/^[a-f0-9]{64}$/);
  let raw;
  if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,descriptor.catalogSha256+'.json'));
  else{const response=await fetch(descriptor.catalogUrl,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);assert((response.headers.get('content-type')||'').startsWith('application/json'));raw=Buffer.from(await response.arrayBuffer());}
  assert.equal(raw.length,descriptor.catalogBytes);assert.equal(sha(raw),descriptor.catalogSha256);
  const catalog=JSON.parse(raw.toString('utf8'));
  assert.equal(catalog.repository,'world-law-us');assert.equal(catalog.country,'US');assert.equal(catalog.totalDocuments,47);assert.equal(catalog.distinctCodeSections,47);
  assert.equal(catalog.officialRelease,'Online@119-154');assert.equal(catalog.documents.length,47);assert.equal(sha(JSON.stringify(catalog.documents)),descriptor.recordsSha256);
  const ownIdentifiers=new Set(),bodyHashes=new Set();let bodyCharacters=0;
  for(const d of catalog.documents){
   assert.equal(d.country,'US');assert.equal(d.repository,'world-law-us');assert.equal(d.kind,'statutory-code-section');assert.equal(d.documentLanguage,'en');assert.equal(d.codeTitle,4);
   assert(!ids.has(d.id));ids.add(d.id);assert(!hashes.has(d.textSha256));hashes.add(d.textSha256);
   assert.match(d.id,/^us-usc-t4-s[0-9a-z]+-pl119-154-fb8bb2cac04a$/);assert.equal(d.sourceIdentifier,'/us/usc/t4/s'+d.sectionNumber);
   assert(!ownIdentifiers.has(d.sourceIdentifier));ownIdentifiers.add(d.sourceIdentifier);
   assert(!bodyHashes.has(d.retainedStatutoryBodySha256));bodyHashes.add(d.retainedStatutoryBodySha256);
   assert.equal(d.sourcePage,'https://uscode.house.gov/us/usc/119-154/t4/s'+d.sectionNumber+'/');
   assert.equal(d.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc04@119-154.zip');
   assert.equal(d.sourceSha256,'fb8bb2cac04aefd358c6026c3a0f369cba732a4154fae3c7e3a74491e518aec9');
   assert.equal(d.archiveSha256,'17e0023c17aafd8b7fd1f43d268a546da17c0fd32fb349f3aafb84727e42806b');
   assert.equal(d.sourceReleaseIdentifier,'Online@119-154');assert.equal(d.revisionIdentifier,'Online@119-154');assert.equal(d.releasePointDate,'2026-12-02');
   assert.equal(d.sourceXMLCreatedMetadata,'2025-03-03T05:15:53');assert(d.retrievedAt.startsWith('2026-12-14T02:29:12'));
   assert.equal(d.effectiveDate,null);assert.equal(d.originalExecutionDate,null);assert.equal(d.currentLegalForceCertified,false);assert.equal(d.authoritativePromulgatedOriginal,false);
   assert.equal(d.positiveLawTitleMetadataObserved,true);assert.equal(d.machineTranslation,false);assert.equal(d.officialSourceExcerpt,false);
   assert.equal(d.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.sourceIdentifier,d.sourceIdentifier);assert.equal(d.sourceReuseReview.retainedBodyOnlyApproved,true);
   assert.equal(d.structuredRendering.renderer,'uslm-section-text-v2-omitted-xhtml');assert(d.projection.retainedLeaves>0);assert(d.projection.omittedSubtrees>0);assert(d.retainedStatutoryBodyNonWhitespaceCharacters>0);
   assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-us/'+d.localPath);
   for(const html of landingHTML){assert.equal(html.split('href="'+d.canonicalUrl+'"').length-1,1);assert(html.includes('id="country-US-directory"'));}
   bodyCharacters+=d.retainedStatutoryBodyNonWhitespaceCharacters;urls.add(d.canonicalUrl);records.push(d);
  }
  assert.equal(ownIdentifiers.size,47);assert.equal(bodyCharacters,44501);
  for(const prefix of ['','en/','zh/','es/'])urls.add('https://nanalab.kr/world-law-us/'+prefix);
  urls.add('https://nanalab.kr/world-law-us/sitemap.xml');
 }
 assert.equal(records.length,47);assert.equal(urls.size,52);
 assert.equal(pub.additionalVerifiedDirectoryDocuments,47);assert.equal(pub.additionalVerifiedDirectoryStatutoryCharacters,44501);
 const status=JSON.parse(await read('publisher-status.json'));
 assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);assert.equal(status.additionalVerifiedDirectoryDocuments,47);
 return {records,urls,count:47,sourceSectionUnit:'U.S.Code section,not47wholeActs'};
}
