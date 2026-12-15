// Replay all forty-four earlier package descriptors through unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v42-batch2.mjs';
import {validateTitle42Batch3Directories} from './validate-title42-batch3-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,45);assert.equal(sha(JSON.stringify(ds)),'90470ba3f9a236edd2245a0dce8ff1b0b6a108b7754d1be23b08e2d88ff22950');assert.equal(sha(JSON.stringify(ds.slice(0,44))),'a28a0a0c3593345296ad3b7429e10f7eb2846d8f0e743e4531f32e6bf20d36b2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,40625);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,99447960);assert.equal(p.additionalVerifiedDirectorySourcePackages,45);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,44),39656,97591926,44),previousRecords);assert.equal(old.count,39656);
 const next=await validateTitle42Batch3Directories(view(ds.slice(44),969,1856034,1),[...previousRecords,...old.records]);assert.equal(next.count,969);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,40625);assert.equal(new Set(records.map(x=>x.id)).size,40625);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,40619);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,40126);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),99447960);assert.equal(urls.size,40788);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,40526);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return{records,urls,count:40625,codeSectionSnapshots:40526,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'40,625 original source snapshots:40,526 Code sections,26 compiled-Act sections,73 court rules.42 represented Code titles plus one Appendix. Title42 remains partial:2,856 sections in three batches. No whole-Act or national-completeness claim.'};
}
