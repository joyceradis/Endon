# Endon

**Endocrinologia e metabolismo · organização de referências, evidências e fluxos de revisão**

Nenhuma das interfaces é um prontuário, uma ferramenta de prescrição ou um produto validado para atendimento. Não use registros, fotografias, credenciais ou outros dados reais.

## Interfaces

- **Catálogo original (`public/`):** interface em português, navegação por módulos, busca e governança editorial. Continua sendo a saída servida pela configuração existente de Vercel.
- **Demonstração modular (`index.html` na raiz):** onze rotas por fragmento, registros glicêmicos fictícios, fila de curadoria e revisão/exportação de uma ficha sintética. Módulos planejados não contêm protocolos operacionais. A compilação da demo é separada. A configuração candidata de Vercel empacota a demonstração em `/demo/` sem substituir o catálogo na raiz; acesso público e publicação dependem da validação e da autorização de release.

## Desenvolvimento e validação

Use Node.js 22 em ambiente de desenvolvimento na nuvem.

```sh
node scripts/check.mjs      # valida o catálogo original
npm run check && npm test   # valida a demonstração e os contratos sintéticos
node scripts/build.mjs      # empacota somente a demo em dist/
```

Sirva `public/` para inspecionar o catálogo ou `dist/` para abrir a demonstração. O workflow de auditoria roda também a navegação em desktop/mobile e a exportação sintética. Nenhum desses checks equivale a aprovação clínica ou muda o destino de publicação.

## Governança editorial

Registre fonte, versão, data de revisão, escopo e status antes de promover uma referência. A versão modular continua restrita a dados sintéticos e não aceita uploads ou registros reais. A disponibilização da demo em um ambiente separado não altera a publicação existente do catálogo.

## Documentação

[AGENTS](AGENTS.md) · [Como acrescentar](COMO_ACRESCENTAR.md) · [Arquitetura](docs/ARCHITECTURE.md) · [Segurança](docs/CLINICAL_SAFETY.md) · [Governança](docs/GOVERNANCE.md) · [Contratos](docs/DATA_CONTRACTS.md) · [Inventário](docs/MIGRATION.md) · [Validação](docs/VALIDATION.md)
