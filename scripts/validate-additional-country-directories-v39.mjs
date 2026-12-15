// Replay all 39 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v38.mjs';
import {validateTitle39Directories} from './validate-title39-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,40);assert.equal(sha(JSON.stringify(ds)),'975a8ec06b926d470ee70330d4bb76c450c24d9c9adb226872aac997372ad95a');assert.equal(sha(JSON.stringify(ds.slice(0,39))),'62315e3d31691a1401601f6dc83dbc9fb8056d54e1f92c8012b075f95dd88ea3');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,37075);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,89302812);assert.equal(a.additionalVerifiedDirectorySourcePackages,40);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,39),36900,88960956,39),previousRecords),next=await validateTitle39Directories(view(ds.slice(39),175,341856,1),[...previousRecords,...old.records]);assert.equal(old.count,36900);assert.equal(next.count,175);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,37075);assert.equal(new Set(records.map(d=>d.id)).size,37075);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,37070);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,36579);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),89302812);assert.equal(urls.size,37210);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,36976);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:37075,codeSectionSnapshots:36976,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'37,075original legal snapshots/37,070sourceIDs:36,976Code sections,26compiled-Act sections,73court rules;39Code titles plus oneAppendix,not wholeActs.'};
}
