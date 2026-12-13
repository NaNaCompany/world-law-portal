import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const approvedRecordsSha256="24af55bc7bc361998f3803ff136574288c354219b13766d4b2add4df7f2ba08b";
export async function validateJp03Editions(read,registry){
 const records=registry.documents.filter(d=>d.repository==='world-law-jp-03');
 if(!records.length)return {records,count:0,urls:new Set()};
 assert.equal(hash(JSON.stringify(records)),approvedRecordsSha256,'Exact reviewed JP03 source records required');
 assert.equal(hash(JSON.stringify(records.slice(0,3130))),"27ebd46ba48bc3e3aa2fd92eb9a2307569e402beb4c03fc34261e99766f83cd8","Previous 3130 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,2630))),"9cb2f57c588122d71872f25c91017fc0fd9db488173d481e85eaa04f27c784ac","Previous 2630 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,2130))),"9a55a1c3a7a3bcc41e39c1aa815d2fa1a2e68a01ced29f92fd02f8ae6a473c1f","Previous 2130 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1630))),"74903fb914e0ad6951e2c28b7c02003eeafca4429c971b2ded811de2f3f5a025","Previous 1630 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1564))),"bc672f41a0e862aad176c488b682eacd117cfb926866523fa21165287593610f","Previous 1564 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1000))),"202eb23cdaace3166c88cd0ff46ce225cc71a917ed4ca6458fe41f9e8b984cb3","Previous 1000 approved JP03 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,500))),"c9f0039f8edd01af84eec9bbe87575613e2c673e75d1efa20034ef482f36b952","Previous 500 approved JP03 source records unchanged");
 const old=JSON.parse(await read('catalog.json'));const baseline=[...(Array.isArray(old)?old:old.documents),...registry.documents.filter(d=>d.repository!=='world-law-jp-03')];
 const existing=new Set(baseline.filter(d=>d.country==='JP').map(d=>d.lawIdentifier||((d.sourcePage||d.sourceData||'').match(/\/(?:law|law_data)\/([0-9A-Z]{15})/)||[])[1]).filter(Boolean));
 const versions=new Set();const textHashes=new Set(baseline.map(d=>d.textSha256).filter(Boolean));
 for(const d of records){
  assert.equal(d.country,'JP');assert.equal(d.repository,'world-law-jp-03');const expectedKind={CabinetOrder:'cabinet-order',ImperialOrder:'imperial-order',MinisterialOrdinance:'ministerial-ordinance'}[d.officialLawType];assert(expectedKind,'Unreviewed JP03 legal type');assert.equal(d.kind,expectedKind);assert.equal(d.editionIntent,'new-law');assert.equal(d.editionScope,'current-at-check');assert(!d.rootRedirect);
  assert(!existing.has(d.lawIdentifier),'JP03 must not duplicate an existing law');existing.add(d.lawIdentifier);
  const key=d.lawIdentifier+':'+d.revisionIdentifier;assert(!versions.has(key));versions.add(key);assert(!textHashes.has(d.textSha256));textHashes.add(d.textSha256);
  assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-jp-03/'+d.localPath);assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.sourceData,'https://laws.e-gov.go.jp/api/2/law_data/'+d.revisionIdentifier);assert.equal(d.bodyRevisionMetadata.law_type,d.officialLawType);assert.equal(d.bodyRevisionMetadata.law_revision_id,d.revisionIdentifier);
 if(['ImperialOrder','MinisterialOrdinance'].includes(d.officialLawType)){assert(({ImperialOrder:['official-imperial-order','historical-treaty-or-explanation'],MinisterialOrdinance:['official-ministerial-ordinance']})[d.officialLawType].includes(d.documentNature));assert.equal(d.sourceReuseReview.documentNature,d.documentNature);assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.policy,'PDL1.0');if(d.documentNature==='historical-treaty-or-explanation'){assert.equal(d.rightsUrl,'https://www.digital.go.jp/resources/open_data/public_data_license_v1.0');assert(d.versionLabel.includes('not an independent statement of current international force'));assert(d.reuseConditions[0].includes('PDL1.0'));}}
  for(const prefix of ['','en/','zh/','es/'])assert.equal((await read(prefix+'index.html')).split('href="'+d.canonicalUrl+'"').length-1,1);
 }
 const pub=JSON.parse(await read('publication.json'));const status=JSON.parse(await read('publisher-status.json'));assert.equal(pub.externalJp03Documents,records.length);assert.equal(status.externalJp03Documents,records.length);
 const urls=new Set(records.map(d=>d.canonicalUrl));for(const suffix of ['','en/','zh/','es/','sitemap.xml'])urls.add('https://nanalab.kr/world-law-jp-03/'+suffix);
 return {records,count:records.length,urls};
}
