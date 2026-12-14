// Replay every prior package through its unchanged immutable validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v19.mjs';
import {validateTitle20Directories} from './validate-title20-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,21);assert.equal(sha(JSON.stringify(ds)),'c1f82346e830f143e20b25ca3be87f6df39f4cff0193e723ecefe41ba9bd6774');assert.equal(sha(JSON.stringify(ds.slice(0,20))),'a51c65a47218dd4ce5c3fcd2d9dcf14e4e13a6715877e5637fe1c4e78d87df17');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,22533);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,52908051);assert.equal(a.additionalVerifiedDirectorySourcePackages,21);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,20),20969,48233725,20),previousRecords),next=await validateTitle20Directories(view(ds.slice(20),1564,4674326,1),[...previousRecords,...old.records]);
 assert.equal(old.count,20969);assert.equal(next.count,1564);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,22533);assert.equal(new Set(records.map(d=>d.id)).size,22533);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,22530);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,22412);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),52908051);assert.equal(urls.size,22573);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,22434);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:22533,codeSectionSnapshots:22434,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'22533 original legal snapshots/22530source identifiers:22434code sections,26compiled-Act sections,73court rules.20code titles plusoneAppendix;not22533wholeActs.'};
}
