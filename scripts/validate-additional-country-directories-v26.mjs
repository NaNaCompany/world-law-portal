// Replay all 26 prior packages through their unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v25.mjs';
import {validateTitle26Directories} from './validate-title26-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,27);assert.equal(sha(JSON.stringify(ds)),'d11dc85c25da8d606b39390e89b685adc029f517471a29191aa68e428280a915');assert.equal(sha(JSON.stringify(ds.slice(0,26))),'cde4d3b884de850387154ffa578d97ac76463e1acd65ed8e1c011969dbf3ce45');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,29473);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,73746640);assert.equal(a.additionalVerifiedDirectorySourcePackages,27);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,26),27573,64812012,26),previousRecords),next=await validateTitle26Directories(view(ds.slice(26),1900,8934628,1),[...previousRecords,...old.records]);
 assert.equal(old.count,27573);assert.equal(next.count,1900);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,29473);assert.equal(new Set(records.map(d=>d.id)).size,29473);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,29470);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,29332);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),73746640);assert.equal(urls.size,29543);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,29374);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:29473,codeSectionSnapshots:29374,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'29,473 original legal snapshots / 29,470 source identifiers: 29,374 code sections, 26 compiled-Act sections and 73 court rules. 26 code titles plus one Appendix; not 29,473 whole Acts.'};
}
