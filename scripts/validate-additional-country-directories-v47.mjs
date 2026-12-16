// Keep all51 earlier descriptors andtheir validators byte-identical.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v46.mjs';
import {validateTitle47Directories} from './validate-title47-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,52);assert.equal(sha(JSON.stringify(ds)),'2a6880d56343c40f9873a01805e72ab492c738045b36f0d58011c95bc85f01fc');assert.equal(sha(JSON.stringify(ds.slice(0,51))),'dac973c2b8f6706ddbf47bba58a3f2ad7e8a349d4cb49d383d3c22c4ae5afce2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,46750);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,112272369);assert.equal(p.additionalVerifiedDirectorySourcePackages,52);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,51),46347,110741593,51),previousRecords);assert.equal(old.count,46347);
 const next=await validateTitle47Directories(view(ds.slice(51),403,1530776,1),[...previousRecords,...old.records]);assert.equal(next.count,403);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,46750);assert.equal(new Set(records.map(x=>x.id)).size,46750);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,46744);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,46246);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),112272369);assert.equal(urls.size,46955);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,46651);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return {records,urls,count:46750,codeSectionSnapshots:46651,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'46,750 additional original English snapshots:46,651 Code sections,26 compiled-Act sections and73 court rules;46,744 source IDs and46,246 body hashes.47 represented Code titles plus one Appendix. Title47 adds403 distinct contexts/wordings. Original text,history andsource-owned labels remain;notes/media are marked omissions. Dates andeditions are separate. No individual commencement,current-force,completeness,human-review orindexing guarantee.'};
}
