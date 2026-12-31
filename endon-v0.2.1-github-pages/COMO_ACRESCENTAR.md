# Entrada canônica de informação

## A. Conhecimento
1. Identificar domínio e procurar duplicatas por identificador, URL e versão.
2. Registrar origem primária, título, publicador, data de publicação, data de consulta, escopo e limitações. Ausências permanecem explícitas.
3. Colocar na fila de curadoria como draft. Não copiar conteúdo protegido nem promover rascunho a protocolo.
4. Revisão independente de evidência, atualidade, aplicabilidade, licença e segurança. Somente então propor publicação por PR.
5. Preservar versão anterior e justificativa; não atualizar silenciosamente regras.

## B. Documentos e registros
Nesta fase, usar exclusivamente fixtures sintéticas. Não enviar fotos ou informações reais à inbox, GitHub, logs ou exportações.
1. Classificar a origem (fixture sintética), preservar os valores literais e unidades.
2. Estruturar campos pelo contrato fechado de docs/DATA_CONTRACTS.md.
3. Campo ilegível ou ausente: null + estado correspondente. Não estimar.
4. Validar schema, duplicidade, unidade e coerência. Rejeitar propriedades desconhecidas.
5. Conferir o registro no demonstrador; revisão não significa validação clínica.
6. Exportar apenas fixture sintética após confirmação.
7. Não confundir transferência manual do JSON com API integrada: não existe integração automática com conversas nesta versão.

A futura ingestão real exigirá ambiente segregado, autorização, revisão de privacidade e segurança, autenticação, controle de acesso, retenção e auditoria antes de qualquer uso.
