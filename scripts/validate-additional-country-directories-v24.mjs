// Replay every prior package through its unchanged immutable validator.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v23.mjs';
import {validateTitle24Directories} from './validate-title24-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,25);assert.equal(sha(JSON.stringify(ds)),'420abe648302be399dc2288e40899a0a87b5ac6f726a6e1a10238d9bdc97afe2');assert.equal(sha(JSON.stringify(ds.slice(0,24))),'9e3e3cd18d53dd299a400668fecd223868a50ae9ecfa7e48ac366639d4e9caf6');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,26389);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,62845186);assert.equal(a.additionalVerifiedDirectorySourcePackages,25);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,24),26330,62756696,24),previousRecords),next=await validateTitle24Directories(view(ds.slice(24),59,88490,1),[...previousRecords,...old.records]);
 assert.equal(old.count,26330);assert.equal(next.count,59);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,26389);assert.equal(new Set(records.map(d=>d.id)).size,26389);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,26386);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,26252);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),62845186);assert.equal(urls.size,26449);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,26290);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:26389,codeSectionSnapshots:26290,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'26,389 original legal snapshots / 26,386 source identifiers: 26,290 code sections,26compiled-Act sections,73court rules.24 code titles plus one Appendix; not 26,389 whole Acts.'};
}
