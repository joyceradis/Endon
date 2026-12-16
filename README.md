# Endon

**[Abrir Endon Studio v0.3](https://endon-preview.joyceradis.chatgpt.site/)** · [Biblioteca](https://endon-preview.joyceradis.chatgpt.site/#/evidence) · [Diabetes](https://endon-preview.joyceradis.chatgpt.site/#/diabetes) · [Revisar exemplo](https://endon-preview.joyceradis.chatgpt.site/#/inbox)

A demonstração pública contém oito áreas de endocrinologia, 13 referências externas e um diário glicêmico fictício. Não aceita dados de pacientes. Os links levam à mesma versão e independem da Vercel.

## Código da demonstração

[Fontes da versão publicada](studio/) · [Catálogo de referências](studio/dist/evidence/catalog.js) · [Verificações](studio/verify.mjs)

Esta branch guarda a cópia da apresentação v0.3 publicada em 15/12/2026, revisão `1adcd5f1dbce2a896211e72e2d57fea02ec8596a` do site. O conteúdo de `studio/dist/` corresponde aos arquivos servidos. Execute `cd studio && node verify.mjs` para conferir o pacote com Node.js 22 ou superior, sem instalar dependências. O site tem publicação independente. Alterar esta cópia não atualiza o site.

## Histórico e escopo

Os arquivos fora de `studio/` preservam a base de desenvolvimento [`bac0a8f`](https://github.com/joyceradis/Endon/tree/bac0a8fae3970dc52f94c2d0877c5f8f67c0b83a). O catálogo original em `public/` e o protótipo modular da raiz continuam disponíveis para consulta histórica. A rota experimental [#4](https://github.com/joyceradis/Endon/pull/4) é uma alternativa da versão anterior. Esta branch não aciona a publicação da Vercel.

[Governança](docs/GOVERNANCE.md) · [Segurança clínica](docs/CLINICAL_SAFETY.md) · [Contrato de dados](docs/DATA_CONTRACTS.md)

A revisão de interface e a verificação do contrato sintético não constituem validação clínica. Não utilizar em atendimento.
