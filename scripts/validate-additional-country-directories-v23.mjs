// Replay every prior package through its unchanged immutable validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v22.mjs';
import {validateTitle23Directories} from './validate-title23-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,24);assert.equal(sha(JSON.stringify(ds)),'9e3e3cd18d53dd299a400668fecd223868a50ae9ecfa7e48ac366639d4e9caf6');assert.equal(sha(JSON.stringify(ds.slice(0,23))),'359f270347c15d6edb5b004479fd26bfe2a4273404edc5ffe5ad90d6e030c111');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,26330);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,62756696);assert.equal(a.additionalVerifiedDirectorySourcePackages,24);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,23),26181,61669319,23),previousRecords),next=await validateTitle23Directories(view(ds.slice(23),149,1087377,1),[...previousRecords,...old.records]);
 assert.equal(old.count,26181);assert.equal(next.count,149);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,26330);assert.equal(new Set(records.map(d=>d.id)).size,26330);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,26327);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,26193);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),62756696);assert.equal(urls.size,26385);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,26231);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:26330,codeSectionSnapshots:26231,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'26,330 original legal snapshots / 26,327 source identifiers: 26,231 code sections,26compiled-Act sections,73court rules.23 code titles plus one Appendix; not 26,330 whole Acts.'};
}
