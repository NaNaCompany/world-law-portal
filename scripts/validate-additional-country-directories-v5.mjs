// Validate real mixed-family totals before immutable earlier release views.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v4.mjs';
import {validateTitle6Directories} from './validate-title6-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,5);assert.equal(sha(JSON.stringify(descriptors)),'1d9d0ac49e752f83902421bab5f8317faad42e63baac270d467b73cd72b028e0');assert.equal(sha(JSON.stringify(descriptors.slice(0,4))),'b649a6725d9c8c3163b66c8964576dfe20017b383fc8834573a37bc7b84679f2');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,1825);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,4197747);assert.equal(actual.additionalVerifiedDirectorySourcePackages,5);}
 const view=(rows,count,characters,packages)=>async name=>{
  if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});
  return read(name);
 };
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,4),1273,2670896,4),previousRecords),next=await validateTitle6Directories(view(descriptors.slice(4),552,1526851,1),[...previousRecords,...previous.records]);assert.equal(previous.count,1273);assert.equal(next.count,552);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,1825);assert.equal(new Set(records.map(d=>d.id)).size,1825);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,1823);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,1812);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),4197747);assert.equal(urls.size,1830);
 return {records,urls,count:1825,sourceSectionUnit:'original code section snapshots,1823 code identifiers,mixed positive/nonpositive title status;not1825wholeActs'};
}
