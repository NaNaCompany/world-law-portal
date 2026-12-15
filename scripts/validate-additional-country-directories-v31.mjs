// Replay all previous source packages with byte-unchanged validators and metadata.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v30.mjs';
import {validateTitle31Directories} from './validate-title31-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,32);assert.equal(sha(JSON.stringify(ds)),'e5688a4a7df7e5b593ef8b0cad411e00603e807dc141f7e5524bef9fa87de1cf');assert.equal(sha(JSON.stringify(ds.slice(0,31))),'1af35af0a93708110409ee8168d3f2fac099b24d30547dbc33fe20787b505588');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,32046);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,80195748);assert.equal(a.additionalVerifiedDirectorySourcePackages,32);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,31),31557,78976903,31),previousRecords),next=await validateTitle31Directories(view(ds.slice(31),489,1218845,1),[...previousRecords,...old.records]);
 assert.equal(old.count,31557);assert.equal(next.count,489);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,32046);assert.equal(new Set(records.map(d=>d.id)).size,32046);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,32042);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,31900);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),80195748);assert.equal(urls.size,32141);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,31947);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:32046,codeSectionSnapshots:31947,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'32,046 original legal snapshots /32,042source identities:31,947Code sections,26compiled-Act sections,73court rules;31Code titles plusoneAppendix,not32,046wholeActs.'};
}
