// Preserve both source-bound validators. Views isolate each immutable descriptor;
// actual combined metadata/totals are checked before either view is supplied.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validateTitle1Directories} from './validate-additional-country-directories.mjs';
import {validateTitle3Directories} from './validate-title3-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json'));
 const descriptors=pub.verifiedAdditionalCountryDirectories;
 assert.equal(descriptors.length,2);assert.equal(sha(JSON.stringify(descriptors)),'1d1c2794f55a5f1c0d6fbd83aab18fcc1c334eafcab7e7860ba92331128682bb');
 assert.equal(sha(JSON.stringify(descriptors.slice(0,1))),'5b48aca504f411b0785385898857f2c0df240daa0fc5305b545edf66c6c756e1');
 assert.deepEqual(status.verifiedAdditionalCountryDirectories,descriptors);
 for(const actual of [pub,status]){assert.equal(actual.additionalVerifiedDirectoryDocuments,97);assert.equal(actual.additionalVerifiedDirectoryStatutoryCharacters,102382);assert.equal(actual.additionalVerifiedDirectorySourcePackages,2);}
 const view=(index,count,characters)=>async name=>{
  if(name==='publication.json'||name==='publisher-status.json'){
   const original=name==='publication.json'?pub:status;
   return JSON.stringify({...original,verifiedAdditionalCountryDirectories:[descriptors[index]],additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:characters});
  }return read(name);
 };
 const first=await validateTitle1Directories(view(0,39,31307),previousRecords);
 const next=await validateTitle3Directories(view(1,58,71075),[...previousRecords,...first.records]);
 assert.equal(first.count,39);assert.equal(next.count,58);
 const records=[...first.records,...next.records],urls=new Set([...first.urls,...next.urls]);
 assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,97);
 assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,97);
 assert.equal(records.reduce((s,d)=>s+d.retainedStatutoryBodyNonWhitespaceCharacters,0),102382);
 assert.equal(urls.size,102);
 return {records,urls,count:97,sourceSectionUnit:'U.S.Code section,not97wholeActs'};
}
