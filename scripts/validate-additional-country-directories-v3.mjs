// Actual combined totals are checked before immutable per-release validator views.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v2.mjs';
import {validateTitle4Directories} from './validate-title4-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,3);assert.equal(sha(JSON.stringify(descriptors)),'b38c15a57ca9513877b332730ac713268e1d846a051100e5a11a696239e25ddb');
 assert.equal(sha(JSON.stringify(descriptors.slice(0,2))),'1d1c2794f55a5f1c0d6fbd83aab18fcc1c334eafcab7e7860ba92331128682bb');
 assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of [pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,144);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,146883);assert.equal(actual.additionalVerifiedDirectorySourcePackages,3);}
 const view=(rows,count,characters,packages)=>async name=>{
  if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});
  return read(name);
 };
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,2),97,102382,2),previousRecords);
 const next=await validateTitle4Directories(view(descriptors.slice(2),47,44501,1),[...previousRecords,...previous.records]);
 assert.equal(previous.count,97);assert.equal(next.count,47);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);
 assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,144);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,144);
 assert.equal(records.reduce((s,d)=>s+d.retainedStatutoryBodyNonWhitespaceCharacters,0),146883);assert.equal(urls.size,149);
 return {records,urls,count:144,sourceSectionUnit:'U.S.Code section,not144wholeActs'};
}
