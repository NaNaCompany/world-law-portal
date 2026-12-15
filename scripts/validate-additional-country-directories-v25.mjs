// Replay all 25 prior packages through their unchanged validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v24.mjs';
import {validateTitle25Directories} from './validate-title25-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,26);assert.equal(sha(JSON.stringify(ds)),'cde4d3b884de850387154ffa578d97ac76463e1acd65ed8e1c011969dbf3ce45');assert.equal(sha(JSON.stringify(ds.slice(0,25))),'420abe648302be399dc2288e40899a0a87b5ac6f726a6e1a10238d9bdc97afe2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,27573);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,64812012);assert.equal(a.additionalVerifiedDirectorySourcePackages,26);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,25),26389,62845186,25),previousRecords),next=await validateTitle25Directories(view(ds.slice(25),1184,1966826,1),[...previousRecords,...old.records]);
 assert.equal(old.count,26389);assert.equal(next.count,1184);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,27573);assert.equal(new Set(records.map(d=>d.id)).size,27573);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,27570);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,27433);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),64812012);assert.equal(urls.size,27638);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,27474);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:27573,codeSectionSnapshots:27474,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'27,573 original legal snapshots / 27,570 source identifiers: 27,474 code sections, 26 compiled-Act sections and 73 court rules. 25 code titles plus one Appendix; not 27,573 whole Acts.'};
}
