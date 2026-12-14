// Preserve all ten prior descriptor records and strict validation modules.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v10.mjs';
import {validateTitle2Directories} from './validate-title2-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,11);assert.equal(sha(JSON.stringify(ds)),'fa54393c9bfe649fcae85ac8505fac334dca0317f56b14378b3fd66c6cc85930');assert.equal(sha(JSON.stringify(ds.slice(0,10))),'04fe4f438f6f7a46c3bbeb17095657ca78951b2c913391ee9447ead2e25b9f90');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,9433);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,20378356);assert.equal(a.additionalVerifiedDirectorySourcePackages,11);}
 const view=(rows,count,chars,packages)=>async name=>name==='publication.json'||name==='publisher-status.json'?JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(name);
 const old=await validatePrevious(view(ds.slice(0,10),8405,18915086,10),previousRecords),next=await validateTitle2Directories(view(ds.slice(10),1028,1463270,1),[...previousRecords,...old.records]);assert.equal(old.count,8405);assert.equal(next.count,1028);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,9433);assert.equal(new Set(records.map(d=>d.id)).size,9433);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,9430);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,9383);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),20378356);assert.equal(urls.size,9443);
 return {records,urls,count:9433,sourceSectionUnit:'original code snapshots /9430identifiers,not9433wholeActs;positive/nonpositive status distinct'};
}
