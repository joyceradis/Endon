# Histórico

## 0.2.1 — Limpeza Estrutural, Nódulo Tireoidiano Marechal Floriano, Glargina 056-R & GitHub Pages
- Removida pasta duplicada `endon-v0.2.0-sus-es/` e código morto em `core/records.js` (contrato `v1` preservado intacto).
- Módulo especialista de Nódulo Tireoidiano (`core/thyroidNodule.js` + `modules/tireoide.js`) conectado ao `app/main.js`, com correção do curto-circuito ACR TI-RADS 2017 (cístico/espongiforme = TR1 / 0 pts), pureza sem relógio implícito (`todayIso`) e alinhamento regulatório à Nota Técnica nº 1/2025-DAET/SAES/MS (BPA-I/SIGTAP + OCIs transversais `09.02.01.001-8` e `09.05.01.006-0`).
- Calculadora NPH -> Glargina U100 (`core/glargine.js` + `modules/diabetes.js`) integrada com via UBS direta vs. LME Portaria SESA-ES nº 056-R.
- Testes automatizados consolidados em `tests/` (`architecture`, `records`, `clinical`, `glargine`, `thyroidNodule`) e pronto para publicação direta via GitHub Pages na raiz (`.nojekyll` + `index.html`).

## 0.1.0 — Fundação (draft)
- Shell Endon, módulos navegáveis, catálogo de fontes candidatas e fixture sintética `DEMO-001`.
