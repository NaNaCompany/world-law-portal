// Exact current totals before immutable views for all earlier source families.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePreviousDirectories} from './validate-additional-country-directories-v8.mjs';
import {validateTitle10Directories} from './validate-title10-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,9);assert.equal(sha(JSON.stringify(descriptors)),'c72348e058f4c9d4aad7188d92f102c9fe203155ed3827ef2b5853bd6f6967d6');assert.equal(sha(JSON.stringify(descriptors.slice(0,8))),'ec17d7f031cd69d034a2cebd139d13c5a35ef80e5681c723030dbc39e56dc2ab');assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of[pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,8127);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,18307958);assert.equal(actual.additionalVerifiedDirectorySourcePackages,9);}
 const view=(rows,count,characters,packages)=>async name=>{if(name==='publication.json'||name==='publisher-status.json')return JSON.stringify({...(name==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters,additionalVerifiedDirectorySourcePackages:packages});return read(name);};
 const previous=await validatePreviousDirectories(view(descriptors.slice(0,8),4609,11655948,8),previousRecords),next=await validateTitle10Directories(view(descriptors.slice(8),3518,6652010,1),[...previousRecords,...previous.records]);assert.equal(previous.count,4609);assert.equal(next.count,3518);
 const records=[...previous.records,...next.records],urls=new Set([...previous.urls,...next.urls]);assert.equal(records.length,8127);assert.equal(new Set(records.map(d=>d.id)).size,8127);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,8124);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,8079);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),18307958);assert.equal(urls.size,8132);
 return {records,urls,count:8127,sourceSectionUnit:'original code snapshots/8124code identifiers,not8127wholeActs;positive/nonpositive status distinct'};
}
