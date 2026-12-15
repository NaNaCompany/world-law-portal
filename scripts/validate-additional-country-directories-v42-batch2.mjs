// Replay all forty-three earlier package descriptors through unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v42.mjs';
import {validateTitle42Batch2Directories} from './validate-title42-batch2-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,44);assert.equal(sha(JSON.stringify(ds)),'a28a0a0c3593345296ad3b7429e10f7eb2846d8f0e743e4531f32e6bf20d36b2');assert.equal(sha(JSON.stringify(ds.slice(0,43))),'050be5e55e6cb3f702ef760966a7a98fb3762992273cb6809fdc8c527320ec2f');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,39656);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,97591926);assert.equal(p.additionalVerifiedDirectorySourcePackages,44);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,43),38717,93366935,43),previousRecords);assert.equal(old.count,38717);
 const next=await validateTitle42Batch2Directories(view(ds.slice(43),939,4224991,1),[...previousRecords,...old.records]);assert.equal(next.count,939);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,39656);assert.equal(new Set(records.map(x=>x.id)).size,39656);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,39650);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,39157);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),97591926);assert.equal(urls.size,39813);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,39557);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return{records,urls,count:39656,codeSectionSnapshots:39557,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'39,656 original source snapshots:39,557 Code sections,26 compiled-Act sections,73 court rules.42 represented Code titles plus one Appendix. Title42 remains partial:1,887 sections in two batches. No whole-Act or national-completeness claim.'};
}
