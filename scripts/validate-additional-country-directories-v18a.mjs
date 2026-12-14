// Replay all eighteen previous source packages with their unchanged modules.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v18.mjs';
import {validateTitle18aDirectories} from './validate-title18a-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;assert.equal(ds.length,19);assert.equal(sha(JSON.stringify(ds)),'fa84d6af262b1c483f1fed6fd1bc8302542dcb44e62a4a1f7d9366b0831857c7');assert.equal(sha(JSON.stringify(ds.slice(0,18))),'5c9f68f4678cd48186b89717dcb84c11ad0b9f8957a8a4455b65878b917c893a');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,20096);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,45714657);assert.equal(a.additionalVerifiedDirectorySourcePackages,19);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,18),19997,45529998,18),previousRecords),next=await validateTitle18aDirectories(view(ds.slice(18),99,184659,1),[...previousRecords,...old.records]);assert.equal(old.count,19997);assert.equal(next.count,99);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,20096);assert.equal(new Set(records.map(d=>d.id)).size,20096);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,20093);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,19988);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),45714657);assert.equal(urls.size,20126);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,19997);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:20096,codeSectionSnapshots:19997,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'20,096original legal-text snapshots/20,093source identifiers:19,997code sections,26compiled-Act sections,73court rules.18code titles plusoneAppendix package,not20,096wholeActs.'};
}
