// Exact current totals before immutable views for every previous source family.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v9.mjs';
import {validateTitle11Directories} from './validate-title11-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,10);assert.equal(sha(JSON.stringify(descriptors)),'04fe4f438f6f7a46c3bbeb17095657ca78951b2c913391ee9447ead2e25b9f90');assert.equal(sha(JSON.stringify(descriptors.slice(0,9))),'c72348e058f4c9d4aad7188d92f102c9fe203155ed3827ef2b5853bd6f6967d6');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,8405);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,18915086);assert.equal(actual.additionalVerifiedDirectorySourcePackages,10);}
 const view=(rows,count,characters,packages)=>async name=>{if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});return read(name);};
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,9),8127,18307958,9),previousRecords),next=await validateTitle11Directories(view(descriptors.slice(9),278,607128,1),[...previousRecords,...previous.records]);assert.equal(previous.count,8127);assert.equal(next.count,278);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,8405);assert.equal(new Set(records.map(d=>d.id)).size,8405);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,8402);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,8356);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),18915086);assert.equal(urls.size,8410);
 return {records,urls,count:8405,sourceSectionUnit:'original code snapshots / 8402 identifiers, not 8405 whole Acts; positive/nonpositive status distinct'};
}
