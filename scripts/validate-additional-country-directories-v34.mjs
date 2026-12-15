// Replay all 34 previous source packages through their byte-unchanged guards.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v33.mjs';
import {validateTitle34Directories} from './validate-title34-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,35);assert.equal(sha(JSON.stringify(ds)),'31399128d99305943d1fa893e6951fa98636f37c9513b00856b4d8f657d21db6');assert.equal(sha(JSON.stringify(ds.slice(0,34))),'8958e15b2f1d5c3f877a821100b0147116e3f4c6eeb8a48519780a0657be8161');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,34228);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,84947912);assert.equal(a.additionalVerifiedDirectorySourcePackages,35);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,34),33441,83104411,34),previousRecords),next=await validateTitle34Directories(view(ds.slice(34),787,1843501,1),[...previousRecords,...old.records]);
 assert.equal(old.count,33441);assert.equal(next.count,787);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,34228);assert.equal(new Set(records.map(d=>d.id)).size,34228);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,34224);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,34078);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),84947912);assert.equal(urls.size,34338);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,34129);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:34228,codeSectionSnapshots:34129,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'34,228original legal snapshots/34,224source identities:34,129Code sections,26compiled-Act sections,73court rules;34Code titles plus oneAppendix,not34,228wholeActs.'};
}
