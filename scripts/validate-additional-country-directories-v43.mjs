// Replay all 46 earlier package descriptors through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v42-batch4.mjs';
import {validateTitle43Directories} from './validate-title43-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,47);assert.equal(sha(JSON.stringify(ds)),'943994e5fb64dcc57962e4a7d6d44e90ed152bc127446bd2a4dc5e3a559c72f7');assert.equal(sha(JSON.stringify(ds.slice(0,46))),'5ab5f8f81b405f338e1a32b5f4180a840990b6407e46a8f60071548f83a0ad6a');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,44770);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,108162043);assert.equal(p.additionalVerifiedDirectorySourcePackages,47);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,46),43598,106383947,46),previousRecords);assert.equal(old.count,43598);
 const next=await validateTitle43Directories(view(ds.slice(46),1172,1778096,1),[...previousRecords,...old.records]);assert.equal(next.count,1172);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,44770);assert.equal(new Set(records.map(x=>x.id)).size,44770);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,44764);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,44271);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),108162043);assert.equal(urls.size,44945);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,44671);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return {records,urls,count:44770,codeSectionSnapshots:44671,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'44,770 original English snapshots:44,671 Code sections,26 compiled-Act sections,73 court rules.43 represented Code titles plus one Appendix. Title43 adds1172 sections,including two explicitly partial table-omitted reproductions. Existing originals and historical snapshots remain. No whole-Act,national completeness or current-force claim.'};
}
