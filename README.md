# Endon

**Endocrinologia e metabolismo · ambiente modular de conhecimento e organização clínica**

Produto independente do ecossistema Joyce Radis. A versão 0.1 é uma demonstração de engenharia exclusivamente com dados sintéticos; não é prontuário, prescrição, calculadora de doses ou dispositivo validado para atendimento.

## Explorar
- Interface responsiva: `index.html`, rotas por módulo e componentes compartilhados.
- Diabetes: visualização de registros glicêmicos fictícios, separação entre medições e lacunas.
- Inbox: simulação de ingestão, revisão e exportação de um registro sintético.
- Biblioteca: fila de curadoria, sem atribuir validação às referências não revisadas.
- Obesidade, tireoide e outros domínios: estrutura e inventário, não protocolos implementados.

## Engenharia
`npm test` executa os testes de domínio e integridade (Node 22, sem dependências).
Sirva a raiz por HTTP em ambiente de desenvolvimento na nuvem para abrir a demonstração; não execute em dispositivos pessoais da mantenedora. Não existe deploy configurado por esta fundação.

## Documentação
[AGENTS](AGENTS.md) · [Como acrescentar](COMO_ACRESCENTAR.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Segurança](docs/CLINICAL_SAFETY.md) · [Governança](docs/GOVERNANCE.md) · [Contratos](docs/DATA_CONTRACTS.md) · [Inventário](docs/MIGRATION.md) · [Validação](docs/VALIDATION.md)

**Status:** DRAFT. Não integrar dados reais, publicar ou considerar apto a uso clínico sem revisão externa e autorização explícita.
