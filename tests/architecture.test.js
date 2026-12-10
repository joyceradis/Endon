import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {modules} from "../modules/registry.js";
import {candidates} from "../evidence/catalog.js";
test("rotas únicas e estados explícitos",()=>{assert.equal(new Set(modules.map(m=>m.id)).size,modules.length);assert.ok(modules.every(m=>["demo","planned"].includes(m.status)&&m.topics.length));});
test("fontes não promovidas silenciosamente",()=>assert.ok(candidates.every(c=>c.status==="candidate"&&c.url.startsWith("https://"))));
test("documentos normativos presentes",()=>{for(const p of ["AGENTS.md","COMO_ACRESCENTAR.md","docs/CLINICAL_SAFETY.md","docs/ARCHITECTURE.md","docs/GOVERNANCE.md","docs/DATA_CONTRACTS.md","docs/VALIDATION.md","schemas/synthetic-glucose-log.v1.json"])assert.ok(existsSync(p),p);});
test("domínio não depende de navegador, rede ou armazenamento",()=>{const src=readFileSync("core/records.js","utf8");assert.doesNotMatch(src,/\b(document|window|fetch|localStorage|sessionStorage)\b/);});
