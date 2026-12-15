import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {validateJp03Editions as prior03,validateJp04Editions as prior04} from './validate-jp-newer-context-20261216.mjs';
const id="jp-egov-327ac0000000266_20261120_508ac0000000089",pin="0f3ef89a5f9b45d3c11d588fd80dc0fa01476d29e03e159ea2a934f2899e342d",hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function priorContext(registry){const later=registry.documents.filter(d=>d.id===id);assert.equal(later.length,1);assert.equal(hash(JSON.stringify(later)),pin);const d=later[0];assert.equal(d.repository,'world-law-jp-02');assert.equal(d.editionIntent,'newer-edition');assert.equal(d.officialLawType,'Act');assert.equal(d.selectionMetadataSource.method,'actual-official-per-law-revision-history');assert.equal(d.lineage.preservedEditions[0].repository,'world-law-jp-01');const documents=registry.documents.filter(d=>d.id!==id);assert.equal(documents.length,8822);return{...registry,documents,totalDocuments:8822};}
export async function validateJp03Editions(read,registry){return prior03(read,priorContext(registry));}
export async function validateJp04Editions(read,registry){return prior04(read,priorContext(registry));}
