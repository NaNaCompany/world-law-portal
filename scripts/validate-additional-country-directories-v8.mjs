// Validate actual totals before immutable views for unchanged prior source-family modules.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v7.mjs';
import {validateTitle9Directories} from './validate-title9-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,8);assert.equal(sha(JSON.stringify(descriptors)),'ec17d7f031cd69d034a2cebd139d13c5a35ef80e5681c723030dbc39e56dc2ab');assert.equal(sha(JSON.stringify(descriptors.slice(0,7))),'5235d2906da9360baf00d177fa6c2ecbd9a5586f3f84419e7e24c5093a5109e8');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,4609);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,11655948);assert.equal(actual.additionalVerifiedDirectorySourcePackages,8);}
 const view=(rows,count,characters,packages)=>async name=>{if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});return read(name);};
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,7),4576,11637484,7),previousRecords),next=await validateTitle9Directories(view(descriptors.slice(7),33,18464,1),[...previousRecords,...previous.records]);assert.equal(previous.count,4576);assert.equal(next.count,33);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,4609);assert.equal(new Set(records.map(d=>d.id)).size,4609);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,4607);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,4572);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),11655948);assert.equal(urls.size,4614);
 return {records,urls,count:4609,sourceSectionUnit:'original code snapshots/4607code identifiers,not4609wholeActs;positive/nonpositive status distinct'};
}
