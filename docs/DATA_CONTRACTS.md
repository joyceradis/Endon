# Contratos — v1

Fixture sintética: schemaVersion = 1; kind = synthetic-glucose-log; source = synthetic-demo; caseId = DEMO-001. observations é uma lista de registros com slot, status, value, unit.

Slots permitidos: jejum, pos-cafe, pre-almoco, pos-almoco, noite. Status: recorded, missing, unreadable. Unidade: mg/dL. recorded exige número finito não negativo; missing/unreadable exigem null. Valores fictícios não têm faixas diagnósticas nem interpretação clínica. Slots únicos. Propriedades adicionais e campos de identidade proibidos. Sem upload ou persistência nesta versão.

Estados de revisão em memória: pending -> reviewed; exportação sintética habilitada apenas após confirmação. Recarregar página reinicia o estado. A conferência técnica não é aprovação clínica.

Catálogo de fontes: id, domínio, publicador, URL, estado candidate. Metadados bibliográficos faltantes são registrados como pendências de curadoria.
