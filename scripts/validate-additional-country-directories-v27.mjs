// Replay all27 previous source packages through unchanged validators.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v26.mjs';
import {validateTitle27Directories} from './validate-title27-directories.mjs';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,28);assert.equal(sha(JSON.stringify(ds)),'58ba424bc5dad9e50fe5e0aecb84273cc644ef8ef5dbbc45d3d761877fe73e5e');assert.equal(sha(JSON.stringify(ds.slice(0,27))),'d11dc85c25da8d606b39390e89b685adc029f517471a29191aa68e428280a915');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const a of[pub,status]){assert.equal(a.additionalVerifiedDirectoryDocuments,29495);assert.equal(a.additionalVerifiedDirectoryStatutoryCharacters,73793285);assert.equal(a.additionalVerifiedDirectorySourcePackages,28);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,27),29473,73746640,27),previousRecords),next=await validateTitle27Directories(view(ds.slice(27),22,46645,1),[...previousRecords,...old.records]);
 assert.equal(old.count,29473);assert.equal(next.count,22);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,29495);assert.equal(new Set(records.map(d=>d.id)).size,29495);assert.equal(new Set(records.map(d=>d.sourceIdentifier)).size,29492);assert.equal(new Set(records.map(d=>d.retainedStatutoryBodySha256)).size,29354);assert.equal(records.reduce((n,d)=>n+d.retainedStatutoryBodyNonWhitespaceCharacters,0),73793285);assert.equal(urls.size,29570);
 assert.equal(records.filter(d=>d.kind==='statutory-code-section').length,29396);assert.equal(records.filter(d=>d.kind==='compiled-act-section').length,26);assert.equal(records.filter(d=>d.kind==='federal-court-rule').length,73);
 return{records,urls,count:29495,codeSectionSnapshots:29396,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'29,495 original legal snapshots /29,492source identities:29,396code sections,26compiled-Act sections,73court rules;27code titles plusoneAppendix, not29,495wholeActs.'};
}
