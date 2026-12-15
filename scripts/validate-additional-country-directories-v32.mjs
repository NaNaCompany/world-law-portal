// Replay all previous source packages with byte-unchanged validators and metadata.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v31.mjs';
import {validateTitle32Directories} from './validate-title32-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,33);assert.equal(sha(JSON.stringify(ds)),'a0f5c29e364e1a05ed0f8e219bf241391ffe07ee9f8f51d3a6425ecd084d291e');assert.equal(sha(JSON.stringify(ds.slice(0,32))),'e5688a4a7df7e5b593ef8b0cad411e00603e807dc141f7e5524bef9fa87de1cf');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,32119);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,80286730);assert.equal(a.additionalVerifiedDirectorySourcePackages,33);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,32),32046,80195748,32),previousRecords),next=await validateTitle32Directories(view(ds.slice(32),73,90982,1),[...previousRecords,...old.records]);
 assert.equal(old.count,32046);assert.equal(next.count,73);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,32119);assert.equal(new Set(records.map(d=>d.id)).size,32119);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,32115);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,31973);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),80286730);assert.equal(urls.size,32219);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,32020);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:32119,codeSectionSnapshots:32020,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'32,119 original legal snapshots/32,115source identities:32,020Code sections,26compiled-Act sections,73court rules;32Code titles plusoneAppendix,not32,119wholeActs.'};
}
