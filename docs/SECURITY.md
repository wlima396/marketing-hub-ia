# Segurança

A versão 0.1.0 é uma demonstração. A navegação por empresa é um filtro de aplicação. Qualquer pessoa com acesso ao navegador pode ler ou alterar o armazenamento local, inclusive o histórico. A gravação lê a cópia persistida antes de aplicar a operação, mas abas simultâneas não têm bloqueio transacional. O histórico identifica a persona demonstrativa, sem autenticação.

Para a Etapa 002, autenticar com Supabase Auth e autorizar no servidor e no banco. SUPER_ADMIN administra a plataforma. CLIENT_ADMIN administra e aprova em sua empresa. EDITOR cria e envia para aprovação. VIEWER consulta registros autorizados. Validar vínculos ativos, políticas RLS e permissões por ação, inclusive Storage e APIs privilegiadas.

Manter credenciais em serviços de segredos no servidor. Usar escopos mínimos e rotação. Nunca colocar tokens sociais, chaves administrativas ou dados sensíveis no navegador ou no código. Se um logotipo remoto for informado, o navegador fará uma requisição HTTPS ao endereço cadastrado ao renderizar o perfil na listagem.

Na fila real, registrar decisão humana e versão de forma transacional. Usar chave de idempotência para publicação e impedir duplicidade com restrição no banco. Para webhooks, validar a assinatura sobre o corpo original, verificar janela de tempo e impedir reenvio do mesmo evento. Redigir logs sem credenciais, dados clínicos ou outros dados sensíveis.

LGPD deve orientar minimização, finalidade, retenção e exclusão. Implementar acesso e exclusão por titular, cascata para objetos de Storage quando aplicável e expiração de backups. Na demonstração, remova os dados locais pelo gerenciamento de dados do site no navegador. Os perfis fornecidos no briefing são referências comerciais autorizadas. Use somente dados fictícios ao preencher os formulários e evite dados de pacientes. Para a Nutri Marcela, revisar a publicidade conforme as regras do CFN antes de publicar.
