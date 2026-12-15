// Replay all 40 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v39.mjs';
import {validateTitle40Directories} from './validate-title40-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,41);assert.equal(sha(JSON.stringify(ds)),'5076760375d8bb8d1ba07ebd74415a7b278d305e8882ad27cdfff4ed560118e2');assert.equal(sha(JSON.stringify(ds.slice(0,40))),'975a8ec06b926d470ee70330d4bb76c450c24d9c9adb226872aac997372ad95a');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,37528);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,89920796);assert.equal(a.additionalVerifiedDirectorySourcePackages,41);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,40),37075,89302812,40),previousRecords),next=await validateTitle40Directories(view(ds.slice(40),453,617984,1),[...previousRecords,...old.records]);assert.equal(old.count,37075);assert.equal(next.count,453);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,37528);assert.equal(new Set(records.map(d=>d.id)).size,37528);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,37522);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,37031);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),89920796);assert.equal(urls.size,37668);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,37429);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:37528,codeSectionSnapshots:37429,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'37,528 original legal snapshots and37,522 source IDs:37,429 Code sections,26 compiled-Act sections and73 court rules;40 Code titles plus one Appendix,not whole Acts.'};
}
