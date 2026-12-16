// Keep all49 earlier descriptors andtheir validators byte-identical.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v44.mjs';
import {validateTitle45Directories} from './validate-title45-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,50);assert.equal(sha(JSON.stringify(ds)),'521bdd05092cd1a573ff1b6b6634cac499c85d2eaab114db27ff3f89f9d37728');assert.equal(sha(JSON.stringify(ds.slice(0,49))),'e65d4805c5bf5d38da0c605d23dd7c75498b8158cd7be549f7a83121999e9449');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,45343);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,109389839);assert.equal(p.additionalVerifiedDirectorySourcePackages,50);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,49),45130,108616860,49),previousRecords);assert.equal(old.count,45130);
 const next=await validateTitle45Directories(view(ds.slice(49),213,772979,1),[...previousRecords,...old.records]);assert.equal(next.count,213);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,45343);assert.equal(new Set(records.map(x=>x.id)).size,45343);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,45337);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,44840);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),109389839);assert.equal(urls.size,45536);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,45244);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return {records,urls,count:45343,codeSectionSnapshots:45244,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'45,343 additional original English snapshots:45,244 Code sections,26 compiled-Act sections,73 court rules;45 represented Code titles plus one Appendix. Title45 adds213 Code contexts and211 different wordings. Four documents formtwo identical-wording pairs withdistinct supplied legal provisions;four retainoriginal source-owned Omitted labels;two are partial reproductions withfive source tables omitted. Earlier originals,history andguards remain unchanged. No national completeness,current-force,commencement,human-review orindexing guarantee.'};
}
