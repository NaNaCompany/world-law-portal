// Replay all 37 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v36.mjs';
import {validateTitle37Directories} from './validate-title37-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,38);assert.equal(sha(JSON.stringify(ds)),'223a2eedd9afe6abf0dc0faa2d395a6fc42a9c747d34df1ffca4a892dc377984');assert.equal(sha(JSON.stringify(ds.slice(0,37))),'ceef2673ca7b2621d4f8610147cf6933136b48479a85aae8370bf3514c61fb25');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,35746);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,86197733);assert.equal(a.additionalVerifiedDirectorySourcePackages,38);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,37),35568,85781252,37),previousRecords),next=await validateTitle37Directories(view(ds.slice(37),178,416481,1),[...previousRecords,...old.records]);assert.equal(old.count,35568);assert.equal(next.count,178);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,35746);assert.equal(new Set(records.map(d=>d.id)).size,35746);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,35742);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,35250);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),86197733);assert.equal(urls.size,35871);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,35647);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:35746,codeSectionSnapshots:35647,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'35,746original legal snapshots/35,742source identities:35,647Code sections,26compiled-Act sections,73court rules;37Code titles plus oneAppendix,not wholeActcounts.'};
}
