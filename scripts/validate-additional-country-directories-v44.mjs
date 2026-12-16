// Keep all47 prior package descriptors and guards byte-identical.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v43.mjs';
import {validateTitle44JointDirectories} from './validate-title44-joint-directories.mjs';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),ds=pub.verifiedAdditionalCountryDirectories;
 assert.equal(ds.length,49);assert.equal(sha(JSON.stringify(ds)),'e65d4805c5bf5d38da0c605d23dd7c75498b8158cd7be549f7a83121999e9449');assert.equal(sha(JSON.stringify(ds.slice(0,47))),'943994e5fb64dcc57962e4a7d6d44e90ed152bc127446bd2a4dc5e3a559c72f7');assert.deepEqual(status.verifiedAdditionalCountryDirectories,ds);
 for(const p of [pub,status]){assert.equal(p.additionalVerifiedDirectoryDocuments,45130);assert.equal(p.additionalVerifiedDirectoryStatutoryCharacters,108616860);assert.equal(p.additionalVerifiedDirectorySourcePackages,49);}
 const view=(rows,count,chars,packages)=>async n=>n==='publication.json'||n==='publisher-status.json'?JSON.stringify({...(n==='publication.json'?pub:status),verifiedAdditionalCountryDirectories:rows,additionalVerifiedDirectoryDocuments:count,additionalVerifiedDirectoryStatutoryCharacters:chars,additionalVerifiedDirectorySourcePackages:packages}):read(n);
 const old=await validatePrevious(view(ds.slice(0,47),44770,108162043,47),previousRecords);assert.equal(old.count,44770);
 const next=await validateTitle44JointDirectories(view(ds.slice(47),360,454817,2),[...previousRecords,...old.records]);assert.equal(next.count,360);
 const records=[...old.records,...next.records],urls=new Set([...old.urls,...next.urls]);assert.equal(records.length,45130);assert.equal(new Set(records.map(x=>x.id)).size,45130);assert.equal(new Set(records.map(x=>x.sourceIdentifier)).size,45124);assert.equal(new Set(records.map(x=>x.retainedStatutoryBodySha256)).size,44629);assert.equal(records.reduce((n,x)=>n+x.retainedStatutoryBodyNonWhitespaceCharacters,0),108616860);assert.equal(urls.size,45317);
 assert.equal(records.filter(x=>x.kind==='statutory-code-section').length,45031);assert.equal(records.filter(x=>x.kind==='compiled-act-section').length,26);assert.equal(records.filter(x=>x.kind==='federal-court-rule').length,73);
 return {records,urls,count:45130,codeSectionSnapshots:45031,compiledActSections:26,federalCourtRules:73,sourceSectionUnit:'45,130 original English snapshots:45,031 Code sections,26 compiled-Act sections,73 court rules;44 represented Code titles plus one Appendix. Eight Title43 documents preserve11 source-owned Omitted labels;two appropriation formulas have distinct act/program contexts;one cross-classification links existing full text without a duplicate body. Title44 positive-law status is verified;other compilation metadata remains source-specific. Existing originals/history preserved. No national completeness,current-force orcommencement guarantee.'};
}
