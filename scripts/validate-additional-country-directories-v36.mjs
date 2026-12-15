// Replay all 36 earlier packages through their byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v35.mjs';
import {validateTitle36Directories} from './validate-title36-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,37);assert.equal(sha(JSON.stringify(ds)),'ceef2673ca7b2621d4f8610147cf6933136b48479a85aae8370bf3514c61fb25');assert.equal(sha(JSON.stringify(ds.slice(0,36))),'f48b432bad10f418eedac33f3178be82708a5aee27eea2f637800bb93f04ac38');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,35568);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,85781252);assert.equal(a.additionalVerifiedDirectorySourcePackages,37);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,36),34396,85214909,36),previousRecords),next=await validateTitle36Directories(view(ds.slice(36),1172,566343,1),[...previousRecords,...old.records]);assert.equal(old.count,34396);assert.equal(next.count,1172);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,35568);assert.equal(new Set(records.map(d=>d.id)).size,35568);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,35564);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,35072);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),85781252);assert.equal(urls.size,35688);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,35469);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:35568,codeSectionSnapshots:35469,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'35,568original legal snapshots/35,564source identities:35,469Code sections,26compiled-Act sections,73court rules;36Code titles plus oneAppendix,not wholeActcounts.'};
}
