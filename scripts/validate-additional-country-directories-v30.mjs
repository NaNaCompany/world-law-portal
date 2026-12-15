// Replay all previous source packages with byte-unchanged validators and metadata.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v29.mjs';
import {validateTitle30Directories} from './validate-title30-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,31);assert.equal(sha(JSON.stringify(ds)),'1af35af0a93708110409ee8168d3f2fac099b24d30547dbc33fe20787b505588');assert.equal(sha(JSON.stringify(ds.slice(0,30))),'abe4efcf3a019aeb498972122a0d67caf2eefe1e30e637418753e8403d833ff9');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,31557);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,78976903);assert.equal(a.additionalVerifiedDirectorySourcePackages,31);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,30),30977,77747436,30),previousRecords),next=await validateTitle30Directories(view(ds.slice(30),580,1229467,1),[...previousRecords,...old.records]);
 assert.equal(old.count,30977);assert.equal(next.count,580);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,31557);assert.equal(new Set(records.map(d=>d.id)).size,31557);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,31553);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,31413);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),78976903);assert.equal(urls.size,31647);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,31458);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:31557,codeSectionSnapshots:31458,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'31,557 original legal snapshots /31,553source identities:31,458Code sections,26compiled-Act sections,73court rules;30Code titles plusoneAppendix,not31,557wholeActs.'};
}
