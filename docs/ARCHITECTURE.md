# Arquitetura v0.1

Decisão: monólito modular independente, com protótipo web de módulos ES nativos sem dependências. Rotas por fragmento possuem endereço próprio; a navegação é compartilhada. Não é o backend futuro. A opção evita instalar dependências ou configurar hosting antes de validar a UX e os contratos; permite migrar para framework com roteamento servidor sem acoplar o domínio.

- app/: shell e roteamento
- modules/: módulos e telas com manifestos de maturidade
- core/: funções puras e validação
- ingestion/: fixtures e fluxo de conferência sintética
- evidence/: catálogo de referências candidatas
- schemas/: contrato versionado
- tests/: regressão e integridade
- docs/: decisões e governança

Dependências: app -> modules -> core; core não depende de DOM, rede, relógio ou persistência. Não há telemetria, cookies, armazenamento local, upload, banco de dados nem API.

Futuro: serviços segregados de conhecimento e informações clínicas; adaptador de ingestão autenticado; acesso humano explícito; eventuais regras clínicas com versão, evidência e validação. A UI nunca deve importar uma base clínica real do GitHub.

Taxonomia: cada domínio possui ID estável, rótulo, subáreas e estado. Adicionar domínio por manifesto + implementação, sem duplicar shell. Não acoplar nome do repositório às rotas internas.
