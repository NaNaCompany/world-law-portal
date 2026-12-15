// Replay all forty-two earlier package descriptors through unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v41.mjs';
import {validateTitle42Directories} from './validate-title42-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,43);assert.equal(sha(JSON.stringify(ds)),'050be5e55e6cb3f702ef760966a7a98fb3762992273cb6809fdc8c527320ec2f');assert.equal(sha(JSON.stringify(ds.slice(0,42))),'fc70f2e2dc4e4a585df5d8f77cb308106722fb0e40c4c226cf34bf2f2dfec039');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,38717);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,93366935);assert.equal(p.additionalVerifiedDirectorySourcePackages,43);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,42),37769,90369448,42),previousRecords);assert.equal(old.count,37769);
 const next=await validateTitle42Directories(view(ds.slice(42),948,2997487,1),[...previousRecords,...old.records]);assert.equal(next.count,948);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,38717);assert.equal(new Set(records.map(x=>x.id)).size,38717);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,38711);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,38218);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),93366935);assert.equal(urls.size,38868);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,38618);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return{records,urls,count:38717,codeSectionSnapshots:38618,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'38,717 original source snapshots:38,618 Code sections,26 compiled-Act sections,73 court rules.42 represented Code titles plus one Appendix;Title42 remains partial. No whole-Act or national-completeness claim.'};
}
