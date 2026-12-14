// New counts are checked against the actual catalog before immutable previous views.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v3.mjs';
import {validateTitle5Directories} from './validate-title5-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,4);assert.equal(sha(JSON.stringify(descriptors)),'b649a6725d9c8c3163b66c8964576dfe20017b383fc8834573a37bc7b84679f2');assert.equal(sha(JSON.stringify(descriptors.slice(0,3))),'b38c15a57ca9513877b332730ac713268e1d846a051100e5a11a696239e25ddb');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,1273);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,2670896);assert.equal(actual.additionalVerifiedDirectorySourcePackages,4);}
 const view=(rows,count,characters,packages)=>async name=>{
  if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});
  return read(name);
 };
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,3),144,146883,3),previousRecords);
 const next=await validateTitle5Directories(view(descriptors.slice(3),1129,2524013,1),[...previousRecords,...previous.records]);assert.equal(previous.count,144);assert.equal(next.count,1129);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);
 assert.equal(records.length,1273);assert.equal(new Set(records.map(d=>d.id)).size,1273);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,1271);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,1260);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),2670896);assert.equal(urls.size,1278);
 return {records,urls,count:1273,sourceSectionUnit:'source section snapshot,1271 distinct code identifiers;not1273wholeActs'};
}
