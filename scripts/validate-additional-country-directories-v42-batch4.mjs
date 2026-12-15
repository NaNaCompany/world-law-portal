// Replay all forty-five earlier package descriptors through unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v42-batch3.mjs';
import {validateTitle42Batch4Directories} from './validate-title42-batch4-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,46);assert.equal(sha(JSON.stringify(ds)),'5ab5f8f81b405f338e1a32b5f4180a840990b6407e46a8f60071548f83a0ad6a');assert.equal(sha(JSON.stringify(ds.slice(0,45))),'90470ba3f9a236edd2245a0dce8ff1b0b6a108b7754d1be23b08e2d88ff22950');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,43598);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,106383947);assert.equal(p.additionalVerifiedDirectorySourcePackages,46);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,45),40625,99447960,45),previousRecords);assert.equal(old.count,40625);
 const next=await validateTitle42Batch4Directories(view(ds.slice(45),2973,6935987,1),[...previousRecords,...old.records]);assert.equal(next.count,2973);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,43598);assert.equal(new Set(records.map(x=>x.id)).size,43598);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,43592);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,43099);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),106383947);assert.equal(urls.size,43767);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,43499);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return{records,urls,count:43598,codeSectionSnapshots:43499,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'43,598 original source snapshots:43,499 Code sections,26 compiled-Act sections,73 court rules.42 represented Code titles plus one Appendix. Title42 remains partial:5,829 sections in four fixed batches across two source partitions. No whole-Act or national-completeness claim.'};
}
