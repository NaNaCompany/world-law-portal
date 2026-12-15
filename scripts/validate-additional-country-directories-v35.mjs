// Replay all 35 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v34.mjs';
import {validateTitle35Directories} from './validate-title35-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,36);assert.equal(sha(JSON.stringify(ds)),'f48b432bad10f418eedac33f3178be82708a5aee27eea2f637800bb93f04ac38');assert.equal(sha(JSON.stringify(ds.slice(0,35))),'31399128d99305943d1fa893e6951fa98636f37c9513b00856b4d8f657d21db6');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,34396);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,85214909);assert.equal(a.additionalVerifiedDirectorySourcePackages,36);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,35),34228,84947912,35),previousRecords),next=await validateTitle35Directories(view(ds.slice(35),168,266997,1),[...previousRecords,...old.records]);assert.equal(old.count,34228);assert.equal(next.count,168);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,34396);assert.equal(new Set(records.map(d=>d.id)).size,34396);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,34392);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,34245);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),85214909);assert.equal(urls.size,34511);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,34297);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:34396,codeSectionSnapshots:34297,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'34,396original legal snapshots/34,392source identities:34,297Code sections,26compiled-Act sections,73court rules;35Code titles plus oneAppendix,not34,396wholeActs.'};
}
