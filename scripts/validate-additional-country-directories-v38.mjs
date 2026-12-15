// Replay all 38 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v37.mjs';
import {validateTitle38Directories} from './validate-title38-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,39);assert.equal(sha(JSON.stringify(ds)),'62315e3d31691a1401601f6dc83dbc9fb8056d54e1f92c8012b075f95dd88ea3');assert.equal(sha(JSON.stringify(ds.slice(0,38))),'223a2eedd9afe6abf0dc0faa2d395a6fc42a9c747d34df1ffca4a892dc377984');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,36900);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,88960956);assert.equal(a.additionalVerifiedDirectorySourcePackages,39);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,38),35746,86197733,38),previousRecords),next=await validateTitle38Directories(view(ds.slice(38),1154,2763223,1),[...previousRecords,...old.records]);assert.equal(old.count,35746);assert.equal(next.count,1154);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,36900);assert.equal(new Set(records.map(d=>d.id)).size,36900);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,36895);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,36404);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),88960956);assert.equal(urls.size,37030);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,36801);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:36900,codeSectionSnapshots:36801,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'36,900original legal snapshots/36,895sourceIDs:36,801Code sections,26compiled-Act sections,73court rules;38Code titles plus oneAppendix,not wholeActs.'};
}
