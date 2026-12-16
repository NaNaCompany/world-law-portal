// Stable, count-free continuation navigation. Earlier exact source assertions remain unchanged.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateAdditionalCountryDirectories as validatePrevious} from './validate-additional-country-directories-v47.mjs';
const FIXED={"repository":"world-law-directory-02","firstVerifiedDiscoveryCommit":"31280e8b8d1435392a114acc670eb905ea2124fe","sourceCommit":"7aac64b04e6b49ae87bbfa2d1623a376ca20efe7","localReleasePath":"collections/us-title48-pl119-154-20261216-batch1/","files":{"collections/us-title48-pl119-154-20261216-batch1/index.html":{"sha256":"064bcb2850dcffcf811f05efc2b5edb34ee2fd252422242b5dd6b5dd400c3afe","bytes":184233},"collections/us-title48-pl119-154-20261216-batch1/en/index.html":{"sha256":"81bd39f0b5ca904bef2c4f03eda996d139d732609771244d14240efe833b4122","bytes":184230},"collections/us-title48-pl119-154-20261216-batch1/zh/index.html":{"sha256":"5e61837832514e719eede09bf2c5d7cc603183fd3429a6eff87b5c316170363e","bytes":184177},"collections/us-title48-pl119-154-20261216-batch1/es/index.html":{"sha256":"ae4354c72b76886c7f76418f08bc04914cdb6947c00e9d6247b62b36f80da961","bytes":184230},"collections/us-title48-pl119-154-20261216-batch1/source-admission.json":{"sha256":"18ad7d9cdf31de53fc5b590defe1d12ba3ae1aa41d14100ce9196b756263eeaf","bytes":315072}}},BASE='https://nanalab.kr/world-law-directory-02/';
const sha=v=>crypto.createHash('sha256').update(v).digest('hex');
const canon=h=>[...h.matchAll(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/g)].map(x=>x[1]);
const links=h=>[...h.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(x=>x[1].replaceAll('&amp;','&'));
async function get(url,observations){
 const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(60000)});assert.equal(r.status,200,url);assert.equal(r.url,url);
 const raw=Buffer.from(await r.arrayBuffer());let removed=0;
 // Match the already-used deployment observer's exact publisher-token binding.
 // A latin1 round trip preserves every byte outside the known edge-added tag.
 const text=raw.toString('latin1').replace(/<script type="module" src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js\/[^"<>]+"[^<>]*><\/script>\n?/g,tag=>{
  const attr=tag.match(/data-cf-beacon='([^']+)'/);if(attr&&JSON.parse(attr[1]).token==='9f3423bb0d034d91bbe1a12afeff2429'){removed++;return '';}return tag;
 });
 const body=Buffer.from(text,'latin1');observations.push({url,status:r.status,rawEntitySHA256:sha(raw),rawEntityBytes:raw.length,sourceEntitySHA256:sha(body),sourceEntityBytes:body.length,knownPublisherEdgeBeaconsRemoved:removed,sourceWordingNormalizationAllowed:false});return body;
}
function tags(html){for(const v of ['G-2ZYSF0173P','GTM-NV2WWQXB','9f3423bb0d034d91bbe1a12afeff2429','ca-pub-9767176956440077','https://nanalab.kr/src_cdn/banner/astra.js','googletagmanager.com/ns.html?id=GTM-NV2WWQXB','data-nana-local-guard'])assert(html.includes(v));assert(/<noscript\b[^>]*>\s*<iframe/.test(html));}
export async function validateContinuedCollectionsNavigation(read){
 const pub=JSON.parse(await read('publication.json'));assert.equal(pub.additionalVerifiedDirectoryDocuments,46750);assert.equal(pub.verifiedAdditionalCountryDirectories.length,52);
 const urls=new Set();
 const observations=[];
 // These current hubs can grow while their first admitted fixed collection stays immutable.
 for(const prefix of ['','en/','zh/','es/']){
  const url=BASE+prefix,html=(await get(url,observations)).toString('utf8');assert.deepEqual(canon(html),[url]);tags(html);assert(links(html).includes(BASE+FIXED.localReleasePath+prefix));
  const root=await read(prefix+'index.html');assert(root.includes('id="law-continued-collections"'));assert.equal(links(root).filter(x=>x===url).length,1);assert(root.includes('data-excluded-from-established-aggregate="true"'));urls.add(url);
 }
 for(const [name,pin] of Object.entries(FIXED.files)){
  const url=BASE+(name.endsWith('/index.html')?name.slice(0,-10):name),raw=await get(url,observations);assert.equal(raw.length,pin.bytes);assert.equal(sha(raw),pin.sha256);urls.add(url);
  if(name.endsWith('.html')){const text=raw.toString('utf8');tags(text);assert.deepEqual(canon(text),[url]);}
  else if(name.endsWith('source-admission.json')){const admission=JSON.parse(raw);assert.equal(admission.sourceDescriptor.sourceCommit,FIXED.sourceCommit);assert.equal(admission.records.length,382);assert.equal(admission.sourceDescriptor.newGlobalWordings,380);assert.equal(admission.navigationAliases.length,1);}
 }
 const xml=(await get(BASE+'sitemap.xml',observations)).toString('utf8');assert(xml.includes('<urlset ')&&!xml.includes('<sitemapindex '));const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);assert.equal(locs.length,new Set(locs).size);
 for(const prefix of ['','en/','zh/','es/'])assert(locs.includes(BASE+prefix)&&locs.includes(BASE+FIXED.localReleasePath+prefix));
 assert(locs.every(x=>x.startsWith(BASE)));urls.add(BASE+'sitemap.xml');
 return {urls,continuedCollectionNavigationVerified:true,continuedCollectionExcludedFromEstablishedAggregate:true,continuedCollectionReadbackObservations:observations};
}
export async function validateAdditionalCountryDirectories(read,previousRecords){
 const previous=await validatePrevious(read,previousRecords);assert.equal(previous.count,46750);
 const current=await validateContinuedCollectionsNavigation(read);
 return {...previous,...current,urls:new Set([...previous.urls,...current.urls])};
}
