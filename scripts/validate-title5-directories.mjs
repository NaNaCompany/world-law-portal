// Reviewed Title5 snapshots use composite source identities, preserving legal contexts.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const approvedMetadataSha256='38dab41b79c9e06df3032339e66c800d18107deed74ec2431906ececfd758f02';
export async function validateTitle5Directories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,1);assert.equal(sha(JSON.stringify(descriptors)),approvedMetadataSha256);assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 const descriptor=descriptors[0];assert.equal(descriptor.country,'US');assert.equal(descriptor.repository,'world-law-us');assert.equal(descriptor.documents,1129);
 assert.equal(descriptor.catalogUrl,'https://nanalab.kr/world-law-us/catalog-shards/us-title5-pl119-154-20261214.json');
 assert.deepEqual(descriptor.languages,['ko','en','zh','es']);assert.deepEqual(descriptor.languagePaths,{ko:'',en:'en/',zh:'zh/',es:'es/'});assert.match(descriptor.verifiedCommit,/^[a-f0-9]{40}$/);
 assert.equal(descriptor.catalogSha256,'413f8edef8ccd0de54ef99453f773cb4d7909a65171c5e6b579c1bfdbb475ebc');assert.equal(descriptor.catalogBytes,10928367);
 let raw;
 if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,descriptor.catalogSha256+'.json'));
 else{const response=await fetch(descriptor.catalogUrl,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);assert((response.headers.get('content-type')||'').startsWith('application/json'));raw=Buffer.from(await response.arrayBuffer());}
 assert.equal(raw.length,descriptor.catalogBytes);assert.equal(sha(raw),descriptor.catalogSha256);
 const catalog=JSON.parse(raw.toString('utf8'));assert.equal(catalog.repository,'world-law-us');assert.equal(catalog.country,'US');assert.equal(catalog.officialRelease,'Online@119-154');assert.equal(catalog.totalDocuments,1129);assert.equal(catalog.distinctCodeSections,1127);assert.equal(catalog.distinctRetainedBodyHashes,1116);assert.equal(catalog.documents.length,1129);assert.equal(sha(JSON.stringify(catalog.documents)),descriptor.recordsSha256);
 const landingHTML=await Promise.all(['','en/','zh/','es/'].map(p=>read(p+'index.html')));
 const ids=new Set(previousRecords.map(d=>d.id)),priorBodies=new Set(previousRecords.map(d=>d.retainedStatutoryBodySha256||d.textSha256)),identities=new Set(),numbered=new Map(),hashes=new Map(),records=[],urls=new Set();let characters=0,tables=0,partial=0,leaves=0,omissions=0,inlineNotices=0;
 for(const d of catalog.documents){
  assert.equal(d.country,'US');assert.equal(d.repository,'world-law-us');assert.equal(d.kind,'statutory-code-section');assert.equal(d.documentLanguage,'en');assert.equal(d.codeTitle,5);assert.equal(d.machineTranslation,false);assert.equal(d.positiveLawTitleMetadataObserved,true);
  assert(!ids.has(d.id));ids.add(d.id);assert.match(d.id,/^us-usc-t5-s[0-9]+[a-z0-9]*(?:-[0-9]+)?-pl119-154-624ae40ad14d$/);
  const route=d.id.slice('us-usc-t5-'.length).split('-pl119')[0];assert.equal(d.sourcePage,'https://uscode.house.gov/us/usc/119-154/t5/'+route+'/');assert.equal(d.sourceIdentifier,'/us/usc/t5/s'+d.sectionNumber);
  assert.equal(d.sourceSnapshotIdentityKey,d.sourceIdentifier+'|'+d.sourceSectionXMLSha256);assert.match(d.sourceSectionXMLSha256,/^[a-f0-9]{64}$/);assert(!identities.has(d.sourceSnapshotIdentityKey));identities.add(d.sourceSnapshotIdentityKey);
  assert.equal(d.sourceSha256,'624ae40ad14dd3251e5a6440889483bce55159f37d02f114cbe130b1b42e1e0a');assert.equal(d.archiveSha256,'1fb786032b84c7d15b26cace4a22c5de97c26a925a32ef21c245d077a3c5abce');assert.equal(d.sourceData,'https://uscode.house.gov/download/releasepoints/us/pl/119/154/xml_usc05@119-154.zip');
  assert.equal(d.sourceReleaseIdentifier,'Online@119-154');assert.equal(d.revisionIdentifier,'Online@119-154');assert.equal(d.releasePointDate,'2026-12-02');assert.equal(d.sourceXMLCreatedMetadata,'2026-09-09T11:00:03');assert(d.retrievedAt.startsWith('2026-12-14T02:54:35'));
  assert.equal(d.effectiveDate,null);assert.equal(d.originalExecutionDate,null);assert.equal(d.currentLegalForceCertified,false);assert.equal(d.authoritativePromulgatedOriginal,false);
  assert.equal(d.sourceReuseReview.policy,'US-government-legislative-text-17USC105');assert.equal(d.sourceReuseReview.retainedBodyOnlyApproved,true);assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.sourceIdentifier,d.sourceIdentifier);
  assert(d.sourceCredit&&d.sourceContext.length);assert.equal(d.sourceContext[0].sourceIdentifier,'/us/usc/t5');assert.equal(d.structuredRendering.renderer,'uslm-section-text-v3-title5');assert(d.projection.retainedLeaves>0);assert(d.projection.omittedSubtrees>0);assert(d.retainedStatutoryBodyNonWhitespaceCharacters>0);
  const tableCount=d.omissions.filter(o=>o.reason==='table').length;assert.equal(d.officialSourceExcerpt,tableCount>0);if(tableCount){assert(d.sourceExcerptReason);assert(d.versionLabel.includes('PARTIAL REPRODUCTION'));partial++;}tables+=tableCount;leaves+=d.projection.retainedLeaves;omissions+=d.projection.omittedSubtrees;
  assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-us/'+d.localPath);
  assert(!priorBodies.has(d.retainedStatutoryBodySha256),'Cross-existing retained body duplicate not approved');
  if(!numbered.has(d.sourceIdentifier))numbered.set(d.sourceIdentifier,[]);numbered.get(d.sourceIdentifier).push(d);
  if(!hashes.has(d.retainedStatutoryBodySha256))hashes.set(d.retainedStatutoryBodySha256,[]);hashes.get(d.retainedStatutoryBodySha256).push(d);
  inlineNotices+=(d.retainedInlineFactualRepealNotices||[]).length;
  for(const html of landingHTML){assert.equal(html.split('href="'+d.canonicalUrl+'"').length-1,1);assert(html.includes('id="country-US-directory"'));if(d.sameNumberedSeparateEnactment)assert(html.includes(d.sourceCredit.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')));}
  characters+=d.retainedStatutoryBodyNonWhitespaceCharacters;urls.add(d.canonicalUrl);records.push(d);
 }
 const collisions=[...numbered.entries()].filter(([,v])=>v.length>1);assert.deepEqual(collisions.map(([k])=>k).sort(),['/us/usc/t5/s3598','/us/usc/t5/s5757']);
 for(const [,rows]of collisions){assert.equal(rows.length,2);assert(rows.every(d=>d.sameNumberedSeparateEnactment));assert.equal(new Set(rows.map(d=>d.sourcePage)).size,2);assert.equal(new Set(rows.map(d=>d.sourceCredit)).size,2);}
 assert.equal(records.filter(d=>d.sameNumberedSeparateEnactment).length,4);
 const repeated=[...hashes.entries()].filter(([,v])=>v.length>1);assert.equal(repeated.length,9);assert.equal(repeated.reduce((n,[,v])=>n+v.length,0),22);
 for(const [hash,rows]of repeated)for(const d of rows){assert.equal(d.sameWordingDifferentContext.bodySha256,hash);assert.equal(d.sameWordingDifferentContext.distinctStatutoryContextsVerified,true);assert.equal(d.sameWordingDifferentContext.newUniqueWordingAsserted,false);assert.deepEqual([...d.sameWordingDifferentContext.peerIDs].sort(),rows.filter(p=>p.id!==d.id).map(p=>p.id).sort());}
 assert.equal(identities.size,1129);assert.equal(numbered.size,1127);assert.equal(hashes.size,1116);assert.equal(characters,2524013);assert.equal(tables,12);assert.equal(partial,9);assert.equal(leaves,72578);assert.equal(omissions,2331);assert.equal(inlineNotices,10);
 for(const prefix of ['','en/','zh/','es/'])urls.add('https://nanalab.kr/world-law-us/'+prefix);urls.add('https://nanalab.kr/world-law-us/sitemap.xml');assert.equal(urls.size,1134);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,1129);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,2524013);assert.equal(actual.additionalVerifiedDirectorySourcePackages,1);}
 return {records,urls,count:1129,sourceSectionUnit:'source section snapshot,1127 distinct code identifiers;not1129wholeActs'};
}
