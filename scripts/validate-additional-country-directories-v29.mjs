// Replay all previous source packages with byte-unchanged validators and metadata.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v28.mjs';
import {validateTitle29Directories} from './validate-title29-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,30);assert.equal(sha(JSON.stringify(ds)),'abe4efcf3a019aeb498972122a0d67caf2eefe1e30e637418753e8403d833ff9');assert.equal(sha(JSON.stringify(ds.slice(0,29))),'3210eff8902e114f0f6fd6f7ca9d452524ed329ea4ae66d0bb4cbad4f55f1763');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,30977);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,77747436);assert.equal(a.additionalVerifiedDirectorySourcePackages,30);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,29),30262,74853245,29),previousRecords),next=await validateTitle29Directories(view(ds.slice(29),715,2894191,1),[...previousRecords,...old.records]);
 assert.equal(old.count,30262);assert.equal(next.count,715);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,30977);assert.equal(new Set(records.map(d=>d.id)).size,30977);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,30973);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,30834);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),77747436);assert.equal(urls.size,31062);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,30878);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:30977,codeSectionSnapshots:30878,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'30,977 original legal snapshots /30,973 source identities:30,878Code sections,26compiled-Act sections,73court rules;29Code titles plusoneAppendix, not30,977wholeActs.'};
}
