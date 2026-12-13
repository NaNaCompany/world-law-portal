import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const approvedDirectoryMetadataSha256='7792c98961130b2f8032fd0d86c8879e210d0db81d44ebf99ba469321e1bda84';
export async function validateCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json'));
 const descriptors=pub.verifiedCountryDirectories;
 assert.equal(sha(JSON.stringify(descriptors)),approvedDirectoryMetadataSha256,'Exact reviewed country directory metadata required');
 assert.equal(descriptors.length,4);assert.equal(sha(JSON.stringify(descriptors.slice(0,3))),'1dff529dfdf1ed8ed43c26b0be4e3c43a4e6ad237d9648a9bf7e615c24f5e8dc','Previously approved1100 source descriptors remain unchanged');assert.equal(sha(JSON.stringify(descriptors.slice(0,2))),'61176b88b6dd09fde89260e9c4525dfcac278cb01d7631e37945edcc86169d80','Previously approved600 directory descriptors remain unchanged');assert.equal(sha(JSON.stringify(descriptors.slice(0,1))),'48174d5bdb341e6035141ac9f42b51c0fc6616f061adb2136810e87c5801d5e7','Previously approved first100 directory descriptor must remain unchanged');
 const urls=new Set(),ids=new Set(previousRecords.map(d=>d.id)),hashes=new Set(previousRecords.map(d=>d.textSha256)),records=[];const landingHTML=await Promise.all(['','en/','zh/','es/'].map(prefix=>read(prefix+'index.html')));
 for(const [index,descriptor] of descriptors.entries()){
  assert.equal(descriptor.repository,'world-law-de');assert.equal(descriptor.country,'DE');
  assert.match(descriptor.verifiedCommit,/^[a-f0-9]{40}$/);assert.match(descriptor.catalogSha256,/^[a-f0-9]{64}$/);
  assert.equal(descriptor.catalogUrl,['https://nanalab.kr/world-law-de/catalog-shards/de-initial-20261213-batch1.json','https://nanalab.kr/world-law-de/catalog-shards/de-20261213-batch2.json','https://nanalab.kr/world-law-de/catalog-shards/de-20261213-batch3.json','https://nanalab.kr/world-law-de/catalog-shards/de-20261213-batch4.json'][index]);assert.equal(descriptor.documents,[100,500,500,500][index]);
  assert.deepEqual(descriptor.languages,['ko','en','zh','es','de']);assert.deepEqual(descriptor.languagePaths,{ko:''});
  let raw;
  if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,descriptor.catalogSha256+'.json'));
  else{const response=await fetch(descriptor.catalogUrl,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);assert((response.headers.get('content-type')||'').startsWith('application/json'));raw=Buffer.from(await response.arrayBuffer());}
  assert.equal(raw.length,descriptor.catalogBytes);assert.equal(sha(raw),descriptor.catalogSha256);
  const catalog=JSON.parse(raw.toString('utf8'));assert.equal(catalog.repository,descriptor.repository);assert.equal(catalog.totalDocuments,descriptor.documents);assert.equal(catalog.documents.length,descriptor.documents);assert.equal(sha(JSON.stringify(catalog.documents)),descriptor.recordsSha256);
  for(const d of catalog.documents){
   assert.equal(d.country,'DE');assert.equal(d.documentLanguage,'de');assert.equal(d.repository,descriptor.repository);assert(['act','ordinance','official-notice','official-decree','ordinance-annex','statutory-bylaw','official-procedural-rule','official-procedural-annex','official-source-heading'].includes(d.kind));
   assert(!ids.has(d.id));ids.add(d.id);assert(!hashes.has(d.textSha256));hashes.add(d.textSha256);
   assert.match(d.id,/^de-gii-[a-z0-9-]+-\d{14}-[a-f0-9]{12}$/);assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-de/'+d.localPath);assert.equal(d.sourcePage,'https://www.gesetze-im-internet.de/'+d.sourceSlug+'/');assert.equal(d.sourceData,d.sourcePage+'xml.zip');
   assert.equal(d.effectiveDate,null);assert.equal(d.authoritativePromulgatedOriginal,false);assert.equal(d.historicalEditionStatus,'not-independently-resolved');if(d.kind==='official-source-heading'){assert.equal(d.sourceReuseReview.policy,'factual-bibliographic-data-only');assert.equal(d.retainedStatutoryBodyNonWhitespaceCharacters,0);assert(d.officialSourceExcerpt&&d.underlyingFullTextPending);}else assert.equal(d.sourceReuseReview.policy,'UrhG-5-1');assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);if(d.kind==='official-decree')assert(d.sourceLawTypeReview?.evidence?.length>0,'Individually inspected decree authority/self-identification evidence required');if(['official-procedural-rule','official-procedural-annex','official-source-heading'].includes(d.kind))assert(d.sourceLawTypeReview?.evidence?.length>0);if(d.kind==='official-procedural-annex'){assert(d.parentSourceRelationship.sourcePage.startsWith('https://www.gesetze-im-internet.de/'));assert(d.parentSourceRelationship.notice.length>0);}if(['ordinance-annex','statutory-bylaw'].includes(d.kind)){assert(d.sourceLawTypeReview?.evidence?.length>0);assert(d.parentSourceRelationship?.sourcePage.startsWith('https://www.gesetze-im-internet.de/'));assert(d.parentSourceRelationship.notice.length>0);}
   for(const html of landingHTML)assert.equal(html.split('href="'+d.canonicalUrl+'"').length-1,1,'Country directory law link');
   urls.add(d.canonicalUrl);records.push(d);
  }
  for(const prefix of ['','en/','zh/','es/','de/'])urls.add('https://nanalab.kr/world-law-de/'+prefix);
  urls.add('https://nanalab.kr/world-law-de/sitemap.xml');
 }
 assert.equal(records.length,1600);assert.equal(pub.additionalCountryDirectoryDocuments,records.length);const excerpts=records.filter(d=>d.officialSourceExcerpt).length,headings=records.filter(d=>d.kind==='official-source-heading').length;assert.equal(excerpts,13);assert.equal(headings,3);assert.equal(pub.additionalCountryDirectoryNormativeBodyDocuments,records.length-excerpts);assert.equal(pub.additionalCountryDirectorySourceExcerpts,excerpts);assert.equal(pub.additionalCountryDirectoryFactualHeadings,headings);
 const status=JSON.parse(await read('publisher-status.json'));assert.deepEqual(status.verifiedCountryDirectories,descriptors);assert.equal(status.additionalCountryDirectoryDocuments,records.length);assert.equal(status.additionalCountryDirectoryNormativeBodyDocuments,records.length-excerpts);assert.equal(status.additionalCountryDirectorySourceExcerpts,excerpts);assert.equal(status.additionalCountryDirectoryFactualHeadings,headings);
 return {urls,records,count:records.length};
}
