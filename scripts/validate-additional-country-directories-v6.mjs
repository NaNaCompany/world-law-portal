// Check actual totals first;all earlier source-family modules remain unchanged.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v5.mjs';
import {validateTitle7Directories} from './validate-title7-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,6);assert.equal(sha(JSON.stringify(descriptors)),'55897f9ad0fc778f182d8b6fd229b29fca4cce0b0637e334cd0aea4716961b9e');assert.equal(sha(JSON.stringify(descriptors.slice(0,5))),'1d9d0ac49e752f83902421bab5f8317faad42e63baac270d467b73cd72b028e0');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,4290);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,10268037);assert.equal(actual.additionalVerifiedDirectorySourcePackages,6);}
 const view=(rows,count,characters,packages)=>async name=>{if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});return read(name);};
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,5),1825,4197747,5),previousRecords),next=await validateTitle7Directories(view(descriptors.slice(5),2465,6070290,1),[...previousRecords,...previous.records]);assert.equal(previous.count,1825);assert.equal(next.count,2465);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,4290);assert.equal(new Set(records.map(d=>d.id)).size,4290);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,4288);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,4253);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),10268037);assert.equal(urls.size,4295);
 return {records,urls,count:4290,sourceSectionUnit:'original code section snapshots/4288code identifiers,not4290wholeActs;positive/nonpositive status distinct'};
}
