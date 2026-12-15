// Replay all 41 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v40.mjs';
import {validateTitle41Directories} from './validate-title41-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,42);assert.equal(sha(JSON.stringify(ds)),'fc70f2e2dc4e4a585df5d8f77cb308106722fb0e40c4c226cf34bf2f2dfec039');assert.equal(sha(JSON.stringify(ds.slice(0,41))),'5076760375d8bb8d1ba07ebd74415a7b278d305e8882ad27cdfff4ed560118e2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,37769);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,90369448);assert.equal(a.additionalVerifiedDirectorySourcePackages,42);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,41),37528,89920796,41),previousRecords),next=await validateTitle41Directories(view(ds.slice(41),241,448652,1),[...previousRecords,...old.records]);assert.equal(old.count,37528);assert.equal(next.count,241);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,37769);assert.equal(new Set(records.map(d=>d.id)).size,37769);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,37763);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,37270);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),90369448);assert.equal(urls.size,37914);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,37670);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:37769,codeSectionSnapshots:37670,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'37,769 original legal snapshots and37,763 source IDs:37,670 Code sections,26 compiled-Act sections and73 court rules;41 Code titles plus one Appendix,not whole Acts.'};
}
