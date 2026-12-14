// Replay all nineteen previous packages with their original immutable guards.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v18a.mjs';
import {validateTitle19Directories} from './validate-title19-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,20);assert.equal(sha(JSON.stringify(ds)),'a51c65a47218dd4ce5c3fcd2d9dcf14e4e13a6715877e5637fe1c4e78d87df17');assert.equal(sha(JSON.stringify(ds.slice(0,19))),'fa84d6af262b1c483f1fed6fd1bc8302542dcb44e62a4a1f7d9366b0831857c7');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,20969);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,48233725);assert.equal(a.additionalVerifiedDirectorySourcePackages,20);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,19),20096,45714657,19),previousRecords),next=await validateTitle19Directories(view(ds.slice(19),873,2519068,1),[...previousRecords,...old.records]);
 assert.equal(old.count,20096);assert.equal(next.count,873);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,20969);assert.equal(new Set(records.map(d=>d.id)).size,20969);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,20966);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,20857);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),48233725);assert.equal(urls.size,21004);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,20870);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:20969,codeSectionSnapshots:20870,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'20,969 original legal-text snapshots/20,966 source identifiers:20,870code sections,26compiled-Act sections,73court rules.19code titles plusoneAppendix package; not20,969wholeActs.'};
}
