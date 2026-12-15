// Replay every previous source package through byte-unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v27.mjs';
import {validateTitle28Directories} from './validate-title28-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,29);assert.equal(sha(JSON.stringify(ds)),'3210eff8902e114f0f6fd6f7ca9d452524ed329ea4ae66d0bb4cbad4f55f1763');assert.equal(sha(JSON.stringify(ds.slice(0,28))),'58ba424bc5dad9e50fe5e0aecb84273cc644ef8ef5dbbc45d3d761877fe73e5e');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,30262);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,74853245);assert.equal(a.additionalVerifiedDirectorySourcePackages,29);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,28),29495,73793285,28),previousRecords),next=await validateTitle28Directories(view(ds.slice(28),767,1059960,1),[...previousRecords,...old.records]);
 assert.equal(old.count,29495);assert.equal(next.count,767);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,30262);assert.equal(new Set(records.map(d=>d.id)).size,30262);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,30258);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,30121);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),74853245);assert.equal(urls.size,30342);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,30163);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:30262,codeSectionSnapshots:30163,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'30,262 original legal snapshots /30,258 source identities:30,163 code sections,26 compiled-Act sections,73 court rules;28 Code titles plus one Appendix, not30,262 whole Acts.'};
}
