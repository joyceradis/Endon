# Workflow de continuidade e evidência

O GitHub Actions executa automaticamente checks de domínio e auditoria de navegador a cada push de foundation/main e PR para main. A execução manual também está disponível quando o workflow estiver na branch padrão.

A auditoria testa navegação, busca, estados de dados, bloqueio de exportação, fixture exportada, reset de revisão, rotas, overflow nas páginas verificadas e ausência de requisições externas/armazenamento durante o percurso testado. Capturas desktop/mobile e JSON de resultados ficam no artefato endon-qa vinculado ao SHA. O pacote de demonstração é um artefato de CI, não site publicado.

Fluxo: mudança -> commit -> CI -> evidência -> revisão independente -> decisão de release. Falha bloqueia avanço; não rebaixar teste para conseguir verde. Novo HEAD exige nova evidência. Não existe auto-merge, deploy, agente autônomo de curadoria nem validação clínica automática. A execução de testes na nuvem não é auditoria humana independente. Não enviar dados reais.

Para outro agente: ler AGENTS.md, PR ativo, checks e artefatos; assumir uma lane de trabalho sem exigir que Joyce execute comandos. Registrar resultados e lacunas no PR. Publicação, uso clínico e dados reais continuam bloqueados.
