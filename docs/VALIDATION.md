# Validação e aceite

## Estado verificado em 15/12/2026

Base: `bac0a8fae3970dc52f94c2d0877c5f8f67c0b83a` (main).
- [Endon CI](https://github.com/joyceradis/Endon/actions/runs/48443859113): success, validação estática.
- [QA e evidências](https://github.com/joyceradis/Endon/actions/runs/48443859103): success, checks de domínio, navegador/privacidade e empacotamento sintético; estados dos passos consultados.
- Os resultados acima não foram reexecutados nesta auditoria e não certificam commits posteriores. Revisão independente de logs, screenshots, acessibilidade e privacidade permanece pendente.

## Próximo candidato

Executar `node scripts/check.mjs`, `npm run check`, `npm test` e workflow de QA no HEAD do PR. Verificar navegação desktop/mobile, contraste, estados vazios, ausência de rede/armazenamento, exportação sintética e artefatos vinculados ao SHA. Registrar falhas e não promover o candidato sem revisão.

## Limites

O catálogo `public/` e a demo `dist/` são entregas distintas. A configuração do repositório aponta para o catálogo; nenhuma URL ativa foi confirmada nesta auditoria. Publicação da demo e uso assistencial continuam bloqueados. Não existe autenticação, persistência, OCR, API, validação clínica ou classificação regulatória nesta versão.

Ver [auditoria datada](AUDIT_2026-12-15.md).
