# Histórico

## 0.2.0 — Motor Clínico Ambulatorial SUS-ES & OCIs PMAE (Zero-PHI)
- Motor puro `core/clinical.js` sem persistência, cookies ou dados identificáveis (Zero-PHI em memória).
- Integração das Ofertas de Cuidados Integrados (OCIs) transversais da Nota Técnica nº 1/2025-DAET/SAES/MS (Retinopatia Diabética `09.05.01.004-3`, Neuro-Oftalmologia `09.05.01.006-0`, Síndrome Coronariana Crônica `09.02.01.003-4`, Insuficiência Cardíaca `09.02.01.006-9`, Risco Cirúrgico `09.02.01.001-8` e Ortopedia `09.03.01.001-1`/`002-0`), preservando consulta especializada presencial (`03.01.01.007-2`) e teleconsulta (`03.01.01.030-7`).
- Estações interativas de Diabetes (mapa 7 pontos, CKD-EPI 2021, travas RENAME, titulação NPH/Regular, pré-auditoria LME Farmácia Cidadã ES e Contrarreferência ARFT-ES), Tireoide (ACR TI-RADS 2017, Bethesda e Levotiroxina), Metabolismo Ósseo (cálcio corrigido, Ca/PTH/VitD, trava renal de bisfosfonatos e LME), Obesidade (linha bariátrica SUS) e Dislipidemias (metas SBC/SBD e alerta de pancreatite).
- Interface Vercel (`public/`) sincronizada sob CSP estrita (`script-src 'self'; style-src 'self'`) e preservação integral dos contratos sintéticos `v1` e auditoria Playwright.

## 0.1.0 — Fundação (draft)
- Shell Endon, módulos navegáveis, catálogo de fontes candidatas.
- Demonstração de perfil glicêmico fictício e inbox com conferência/exportação sintética.
- Contrato, testes, CI proposta e governança.
