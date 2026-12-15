// Admit only the completed second translation partition's nine exact directory URLs.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const approvedMetadataSHA256='a38b59f4320ee38b0d7cf3ad23765f9721a5287fda9f6a724712a828f1884cd8';
// The pinned record is a verified historical snapshot. Fresh mutable-landing checks are explicit at admission.
export async function validateTranslation02Directory(read,{verifyCurrentEntities=false}={}){
 const pub=JSON.parse(await read('publication.json')),status=JSON.parse(await read('publisher-status.json')),scope=JSON.parse(await read('collection-scope.json'));
 const rows=pub.machineTranslationDirectoryPartitions;assert.equal(sha(JSON.stringify(rows)),approvedMetadataSHA256,'Exact completed partition metadata required');assert.deepEqual(status.machineTranslationDirectoryPartitions,rows);assert.deepEqual(scope.machineTranslationDirectoryPartitions,rows);assert.equal(rows.length,1);const d=rows[0];
 assert.equal(d.repository,'world-law-i18n-02');assert.equal(d.verifiedCommit,'8d7e7e00a4b230a1505ddbb306d1ceb212c018a4');assert.equal(d.sourceDocuments,48);assert.equal(d.bodyTranslations,384);assert.equal(d.targetsPerSource,8);assert.equal(d.sourceLanguageExcluded,true);assert.deepEqual(d.sourceLanguages,['de']);assert.equal(d.HTMLPages,394);assert.equal(d.sitemapURLs,394);assert.equal(d.allPublicFilesHTTPVerified,1041);assert.equal(d.machineTranslationNotOfficial,true);assert.equal(d.humanLegalTranslationReview,false);
 const base='https://nanalab.kr/world-law-i18n-02/';assert.equal(d.launchURL,base);assert.deepEqual(d.languages,['ko','en','ja','zh','es','fr','ru','pt']);const expected=new Set([base,...d.languages.map(x=>base+x+'/')]);assert.equal(expected.size,9);assert.deepEqual(new Set(d.directoryEntities.map(x=>x.url)),expected);
 assert.equal(d.sitemap.url,base+'sitemap.xml');for(const u of [base+'fake/',base+'de/',base+'world-laws/unreviewed.html','https://nanalab.kr/world-law-i18n-03/'])assert(!expected.has(u));
 if(!verifyCurrentEntities)return expected;
 async function entity(v){
  let raw;if(process.env.NANA_LAW_CATALOG_CACHE)raw=await fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE,v.sha256+'.entity'));
  else{const r=await fetch(v.url,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(r.status,200);raw=Buffer.from(await r.arrayBuffer());}
  assert.equal(raw.length,v.bytes);assert.equal(sha(raw),v.sha256);return raw.toString('utf8');
 }
 for(const v of d.directoryEntities){
  assert(expected.has(v.url));const html=await entity(v);const canonical=[...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)].map(x=>x[1]);assert.deepEqual(canonical,[v.url]);
  for(const token of ['G-2ZYSF0173P','GTM-NV2WWQXB','9f3423bb0d034d91bbe1a12afeff2429','ca-pub-9767176956440077','https://nanalab.kr/src_cdn/banner/astra.js','googletagmanager.com/ns.html?id=GTM-NV2WWQXB','data-nana-local-guard'])assert(html.includes(token));
 }
 assert.equal(d.sitemap.url,base+'sitemap.xml');const xml=await entity(d.sitemap);const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);assert.equal(locs.length,394);assert.equal(new Set(locs).size,394);for(const u of expected)assert(locs.includes(u));for(const u of locs)assert(u.startsWith(base)&&!u.startsWith(base+'de/'));
 for(const u of [base+'fake/',base+'de/',base+'world-laws/unreviewed.html','https://nanalab.kr/world-law-i18n-03/'])assert(!expected.has(u));
 return expected;
}
