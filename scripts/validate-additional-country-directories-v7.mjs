// Validate actual totals before immutable metadata views for unchanged older checks.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v6.mjs';
import {validateTitle8Directories} from './validate-title8-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,7);assert.equal(sha(JSON.stringify(descriptors)),'5235d2906da9360baf00d177fa6c2ecbd9a5586f3f84419e7e24c5093a5109e8');assert.equal(sha(JSON.stringify(descriptors.slice(0,6))),'55897f9ad0fc778f182d8b6fd229b29fca4cce0b0637e334cd0aea4716961b9e');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,4576);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,11637484);assert.equal(actual.additionalVerifiedDirectorySourcePackages,7);}
 const view=(rows,count,characters,packages)=>async name=>{if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});return read(name);};
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,6),4290,10268037,6),previousRecords),next=await validateTitle8Directories(view(descriptors.slice(6),286,1369447,1),[...previousRecords,...previous.records]);assert.equal(previous.count,4290);assert.equal(next.count,286);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,4576);assert.equal(new Set(records.map(d=>d.id)).size,4576);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,4574);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,4539);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),11637484);assert.equal(urls.size,4581);
 return {records,urls,count:4576,sourceSectionUnit:'original code section snapshots/4574code identifiers,not4576wholeActs;positive/nonpositive status distinct'};
}
