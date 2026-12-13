import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const recordsHash = rows => sha(JSON.stringify(rows));

async function readPublicShard(descriptor) {
  if (process.env.NANA_LAW_CATALOG_CACHE) {
    // The filename is a validated SHA-256, never a caller-supplied path.
    return fs.readFile(path.join(process.env.NANA_LAW_CATALOG_CACHE, descriptor.sha256 + '.json'));
  }
  const response = await fetch(descriptor.url, {
    redirect: 'error', signal: AbortSignal.timeout(60000),
    headers: {'User-Agent': 'NaNaLawLibrary-CatalogVerification/1.0'}
  });
  assert.equal(response.status, 200, 'Published catalog shard unavailable');
  assert((response.headers.get('content-type') || '').toLowerCase().startsWith('application/json'), 'Catalog JSON MIME required');
  return Buffer.from(await response.arrayBuffer());
}

/** Resolve verified immutable metadata; original inline records retain their order. */
export async function loadAdditionsCatalog(read, {readShard = readPublicShard} = {}) {
  const raw = JSON.parse(await read('additions-catalog.json'));
  assert([1, 2].includes(raw.schemaVersion), 'Unknown additions catalog schema');
  assert(Array.isArray(raw.documents), 'Inline document array required');
  if (raw.schemaVersion === 1) {
    assert(!raw.externalDocumentShards, 'External shards require schema 2');
    assert.equal(raw.totalDocuments, raw.documents.length);
    return raw;
  }
  assert.equal(raw.inlineDocumentCount, raw.documents.length, 'Inline count differs');
  assert.equal(raw.documentStorage, 'inline-and-verified-external-shards-v1');
  assert(Array.isArray(raw.externalDocumentShards) && raw.externalDocumentShards.length > 0);
  const documents = [...raw.documents], ids = new Set(documents.map(d => d.id));
  assert.equal(ids.size, documents.length, 'Duplicate inline document ID');
  const shardIds = new Set(), shardURLs = new Set();
  for (const descriptor of raw.externalDocumentShards) {
    assert.match(descriptor.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert(!shardIds.has(descriptor.id)); shardIds.add(descriptor.id);
    assert.match(descriptor.repository, /^world-law-[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.match(descriptor.commit, /^[a-f0-9]{40}$/);
    assert.match(descriptor.sha256, /^[a-f0-9]{64}$/);
    assert.match(descriptor.recordsSha256, /^[a-f0-9]{64}$/);
    assert(Number.isSafeInteger(descriptor.documents) && descriptor.documents > 0);
    assert(Number.isSafeInteger(descriptor.bytes) && descriptor.bytes > 0 && descriptor.bytes < 95000000);
    const url = new URL(descriptor.url);
    assert.equal(url.origin, 'https://nanalab.kr');
    assert(!url.username && !url.password && !url.search && !url.hash);
    assert.equal(url.href, descriptor.url, 'Noncanonical shard URL');
    assert(new RegExp('^/' + descriptor.repository + '/catalog-shards/[a-z0-9]+(?:-[a-z0-9]+)*\\.json$').test(url.pathname), 'Wrong shard namespace');
    assert(!shardURLs.has(url.href)); shardURLs.add(url.href);
    const bytes = Buffer.from(await readShard(descriptor));
    assert.equal(bytes.length, descriptor.bytes, 'Catalog shard byte count differs');
    assert.equal(sha(bytes), descriptor.sha256, 'Catalog shard SHA-256 differs');
    const shard = JSON.parse(bytes.toString('utf8'));
    assert.equal(shard.schemaVersion, 1); assert.equal(shard.repository, descriptor.repository);
    assert.equal(shard.id, descriptor.id); assert.equal(shard.totalDocuments, descriptor.documents);
    assert.equal(shard.documents.length, descriptor.documents);
    assert.equal(recordsHash(shard.documents), descriptor.recordsSha256, 'Exact shard records required');
    for (const document of shard.documents) {
      assert.equal(document.repository, descriptor.repository, 'Record repository differs');
      assert(!ids.has(document.id), 'Duplicate document across catalogs'); ids.add(document.id);
      documents.push(document);
    }
  }
  assert.equal(documents.length, raw.totalDocuments, 'Aggregate catalog count differs');
  return {...raw, documents};
}
