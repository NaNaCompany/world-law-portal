import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const approvedRecordsSha256="bc672f41a0e862aad176c488b682eacd117cfb926866523fa21165287593610f";
export async function validateJp03Editions(read,registry){
 const records=registry.documents.filter(d=>d.repository==='world-law-jp-03');
 if(!records.length)return {records,count:0,urls:new Set()};
 assert.equal(hash(JSON.stringify(records)),approvedRecordsSha256,'Exact reviewed JP03 source records required');
 assert.equal(hash(JSON.stringify(records.slice(0,1000))),"202eb23cdaace3166c88cd0ff46ce225cc71a917ed4ca6458fe41f9e8b984cb3","Previous 1000 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,500))),"c9f0039f8edd01af84eec9bbe87575613e2c673e75d1efa20034ef482f36b952","Previous 500 approved JP03 source records unchanged");
 const old=JSON.parse(await read('catalog.json'));const baseline=[...(Array.isArray(old)?old:old.documents),...registry.documents.filter(d=>d.repository!=='world-law-jp-03')];
 const existing=new Set(baseline.filter(d=>d.country==='JP').map(d=>d.lawIdentifier||((d.sourcePage||d.sourceData||'').match(/\/(?:law|law_data)\/([0-9A-Z]{15})/)||[])[1]).filter(Boolean));
 const versions=new Set();const textHashes=new Set(baseline.map(d=>d.textSha256).filter(Boolean));
 for(const d of records){
  assert.equal(d.country,'JP');assert.equal(d.repository,'world-law-jp-03');assert.equal(d.officialLawType,'CabinetOrder');assert.equal(d.kind,'cabinet-order');assert.equal(d.editionIntent,'new-law');assert.equal(d.editionScope,'current-at-check');assert(!d.rootRedirect);
  assert(!existing.has(d.lawIdentifier),'JP03 must not duplicate an existing law');existing.add(d.lawIdentifier);
  const key=d.lawIdentifier+':'+d.revisionIdentifier;assert(!versions.has(key));versions.add(key);assert(!textHashes.has(d.textSha256));textHashes.add(d.textSha256);
  assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-jp-03/'+d.localPath);assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.sourceData,'https://laws.e-gov.go.jp/api/2/law_data/'+d.revisionIdentifier);assert.equal(d.bodyRevisionMetadata.law_type,'CabinetOrder');assert.equal(d.bodyRevisionMetadata.law_revision_id,d.revisionIdentifier);
  for(const prefix of ['','en/','zh/','es/'])assert.equal((await read(prefix+'index.html')).split('href="'+d.canonicalUrl+'"').length-1,1);
 }
 const pub=JSON.parse(await read('publication.json'));const status=JSON.parse(await read('publisher-status.json'));assert.equal(pub.externalJp03Documents,records.length);assert.equal(status.externalJp03Documents,records.length);
 const urls=new Set(records.map(d=>d.canonicalUrl));for(const suffix of ['','en/','zh/','es/','sitemap.xml'])urls.add('https://nanalab.kr/world-law-jp-03/'+suffix);
 return {records,count:records.length,urls};
}
