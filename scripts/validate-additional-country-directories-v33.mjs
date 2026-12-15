// Replay all previous source packages with byte-unchanged validators and metadata.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v32.mjs';
import {validateTitle33Directories} from './validate-title33-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,34);assert.equal(sha(JSON.stringify(ds)),'8958e15b2f1d5c3f877a821100b0147116e3f4c6eeb8a48519780a0657be8161');assert.equal(sha(JSON.stringify(ds.slice(0,33))),'a0f5c29e364e1a05ed0f8e219bf241391ffe07ee9f8f51d3a6425ecd084d291e');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,33441);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,83104411);assert.equal(a.additionalVerifiedDirectorySourcePackages,34);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,33),32119,80286730,33),previousRecords),next=await validateTitle33Directories(view(ds.slice(33),1322,2817681,1),[...previousRecords,...old.records]);
 assert.equal(old.count,32119);assert.equal(next.count,1322);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,33441);assert.equal(new Set(records.map(d=>d.id)).size,33441);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,33437);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,33292);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),83104411);assert.equal(urls.size,33546);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,33342);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:33441,codeSectionSnapshots:33342,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'33,441 original legal snapshots/33,437source identities:33,342Code sections,26compiled-Act sections,73court rules;33Code titles plusoneAppendix,not33,441wholeActs.'};
}
