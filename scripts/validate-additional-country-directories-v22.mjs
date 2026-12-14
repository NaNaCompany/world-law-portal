// Replay every prior package through its unchanged immutable validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v21.mjs';
import {validateTitle22Directories} from './validate-title22-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,23);assert.equal(sha(JSON.stringify(ds)),'359f270347c15d6edb5b004479fd26bfe2a4273404edc5ffe5ad90d6e030c111');assert.equal(sha(JSON.stringify(ds.slice(0,22))),'74f5d14b776f9f94dfee49017e72bfd6a5d25d9de2f2ccd9c4201af0e37622b2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,26181);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,61669319);assert.equal(a.additionalVerifiedDirectorySourcePackages,23);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,22),23197,56064623,22),previousRecords),next=await validateTitle22Directories(view(ds.slice(22),2984,5604696,1),[...previousRecords,...old.records]);
 assert.equal(old.count,23197);assert.equal(next.count,2984);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,26181);assert.equal(new Set(records.map(d=>d.id)).size,26181);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,26178);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,26044);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),61669319);assert.equal(urls.size,26231);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,26082);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:26181,codeSectionSnapshots:26082,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'26,181 original legal snapshots / 26,178 source identifiers: 26,082 code sections,26compiled-Act sections,73court rules.22 code titles plus one Appendix; not 26,181 whole Acts.'};
}
