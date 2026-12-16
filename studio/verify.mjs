import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {mods,domains,lookup} from './dist/modules/registry.js'
import {sources} from './dist/evidence/catalog.js'
import {syntheticLog as demo} from './dist/ingestion/fixtures.js'
import {validateRecord,summarize,exportReviewed} from './dist/core/records.js'
import {diabetes} from './dist/modules/diabetes.js'
import {inbox} from './dist/modules/inbox.js'
for (const f of ['app/main','app/ui','modules/registry','modules/diabetes','modules/inbox','core/records','ingestion/fixtures','evidence/catalog']){
 const p='dist/'+f+'.js'
 execFileSync(process.execPath,['--check',p])
 assert.doesNotMatch(readFileSync(p,'utf8'),/fetch\(|XMLHttpRequest|localStorage|sessionStorage|indexedDB|navigator.sendBeacon|WebSocket/)
}
assert.equal(new Set(mods.map(m=>m[0])).size,11)
assert.equal(domains.length,8)
for (const [id] of domains) assert(sources.some(s=>s.domain===id))
assert.equal(sources.length,13)
assert.equal(new Set(sources.map(s=>s.url)).size,sources.length)
for (const s of sources) {
 const u=new URL(s.url)
 assert.equal(u.protocol,'https:')
 assert(['www.gov.br','diretriz.diabetes.org.br','professional.diabetes.org','www.endocrine.org','pubmed.ncbi.nlm.nih.gov','www.thyroid.org'].includes(u.host))
}
assert(sources.some(s=>lookup(s,'hipofise')))
assert(sources.some(s=>lookup(s,'169 glargina')))
assert.deepEqual(summarize(demo),{recorded:3,missing:1,unreadable:1})
assert.throws(()=>exportReviewed(demo,false))
assert.deepEqual(JSON.parse(exportReviewed(demo,true)),demo)
assert(validateRecord({...demo,patient:'invalid'}).length)
assert(validateRecord({...demo,observations:[{...demo.observations[2],value:0}]}).length)
assert.match(diabetes(),/Ilegível/)
assert.match(inbox(),/id="export"[^>]*disabled/)
console.log('OK · 11 rotas, 8 áreas, 13 links distintos, diário fictício e exportação')
