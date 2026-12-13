import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const approvedRecordsSha256="f68236bfb2683b11dd5989e46d6e11cdc9459d246004854a5eb9186591bd72ea";
export async function validateJp04Editions(read,registry){
 const records=registry.documents.filter(d=>d.repository==='world-law-jp-04');
 assert(records.length>0,'The connected JP04 corpus must not be empty');
 assert.equal(hash(JSON.stringify(records)),approvedRecordsSha256,'Exact reviewed JP04 source records required');
 assert.equal(hash(JSON.stringify(records.slice(0,2775))),"f8c418903788d4a47f8d6077088f5b011c8d659d2cc90d2b16e7b7092f1c74aa","Previous 2775 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,2365))),"4da9e4df8e96bd224eef03034137deb595d1454b6e29a8f3a450faf7906589a9","Previous 2365 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,2360))),"5b7bbf9718b334561bbad878ae3fe031a205fdf4c8405cc8d740439835a89831","Previous 2360 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1860))),"70a452e382d5404d9abbc65c18287793d831df352c70cacf8f5212e5c8898c7d","Previous 1860 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1643))),"28d39ad88541cd9a1ba190a33d7438725c6027255695d7a661b437a754a187a2","Previous 1643 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1143))),"9d15c96c06f3154e72e9d92e5611993bcc05f4dfc80d088fb4267c7db2ea8005","Previous 1143 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,1000))),"3075c762d67730bbc55b798fba3ee62ff08d52b9dfd78b549e707b95214a7ad6","Previous 1000 approved JP04 source records unchanged");
 assert.equal(hash(JSON.stringify(records.slice(0,500))),"b0be596c678e6ba33d4e8456db619fe7a34737f7310c60da9c67657a2c2529bd","Previous 500 approved JP04 source records unchanged");
 const old=JSON.parse(await read('catalog.json'));const baseline=[...(Array.isArray(old)?old:old.documents),...registry.documents.filter(d=>d.repository!=='world-law-jp-04')];
 const existing=new Set(baseline.filter(d=>d.country==='JP').map(d=>d.lawIdentifier||((d.sourcePage||d.sourceData||'').match(/\/(?:law|law_data)\/([0-9A-Z]{15})/)||[])[1]).filter(Boolean));
 const versions=new Set();const textHashes=new Set(baseline.map(d=>d.textSha256).filter(Boolean));
 for(const d of records){
  assert.equal(d.country,'JP');assert.equal(d.repository,'world-law-jp-04');assert(['MinisterialOrdinance','Rule'].includes(d.officialLawType),'Unreviewed JP04 legal type');assert.equal(d.kind,{MinisterialOrdinance:'ministerial-ordinance',Rule:'rule'}[d.officialLawType]);assert.equal(d.editionIntent,'new-law');assert.equal(d.editionScope,'current-at-check');assert(!d.rootRedirect);
  assert(!existing.has(d.lawIdentifier),'JP04 must not duplicate an existing law');existing.add(d.lawIdentifier);
  const key=d.lawIdentifier+':'+d.revisionIdentifier;assert(!versions.has(key));versions.add(key);assert(!textHashes.has(d.textSha256));textHashes.add(d.textSha256);
  assert.equal(d.canonicalUrl,'https://nanalab.kr/world-law-jp-04/'+d.localPath);assert.equal(d.localPath,'world-laws/'+d.id+'.html');assert.equal(d.sourceData,'https://laws.e-gov.go.jp/api/2/law_data/'+d.revisionIdentifier);assert.equal(d.bodyRevisionMetadata.law_type,d.officialLawType);assert.equal(d.bodyRevisionMetadata.law_revision_id,d.revisionIdentifier);
  assert.equal(d.documentNature,{MinisterialOrdinance:'official-ministerial-ordinance',Rule:'official-rule'}[d.officialLawType]);assert.equal(d.sourceReuseReview.documentNature,d.documentNature);assert.equal(d.sourceReuseReview.sourceSha256,d.sourceSha256);assert.equal(d.sourceReuseReview.policy,'PDL1.0');
  for(const prefix of ['','en/','zh/','es/'])assert.equal((await read(prefix+'index.html')).split('href="'+d.canonicalUrl+'"').length-1,1);
 }
 const pub=JSON.parse(await read('publication.json'));const status=JSON.parse(await read('publisher-status.json'));assert.equal(pub.externalJp04Documents,records.length);assert.equal(status.externalJp04Documents,records.length);
 const urls=new Set(records.map(d=>d.canonicalUrl));for(const suffix of ['','en/','zh/','es/','sitemap.xml'])urls.add('https://nanalab.kr/world-law-jp-04/'+suffix);
 return {records,count:records.length,urls};
}
