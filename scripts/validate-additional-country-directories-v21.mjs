// Replay every prior package through its unchanged immutable validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v20.mjs';
import {validateTitle21Directories} from './validate-title21-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,22);assert.equal(sha(JSON.stringify(ds)),'74f5d14b776f9f94dfee49017e72bfd6a5d25d9de2f2ccd9c4201af0e37622b2');assert.equal(sha(JSON.stringify(ds.slice(0,21))),'c1f82346e830f143e20b25ca3be87f6df39f4cff0193e723ecefe41ba9bd6774');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,23197);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,56064623);assert.equal(a.additionalVerifiedDirectorySourcePackages,22);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,21),22533,52908051,21),previousRecords),next=await validateTitle21Directories(view(ds.slice(21),664,3156572,1),[...previousRecords,...old.records]);
 assert.equal(old.count,22533);assert.equal(next.count,664);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,23197);assert.equal(new Set(records.map(d=>d.id)).size,23197);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,23194);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,23072);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),56064623);assert.equal(urls.size,23242);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,23098);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:23197,codeSectionSnapshots:23098,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'23197 original legal snapshots/23194source identifiers:23098code sections,26compiled-Act sections,73court rules.21code titles plusoneAppendix;not23197wholeActs.'};
}
