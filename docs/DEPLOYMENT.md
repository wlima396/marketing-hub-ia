# Estratégia futura de implantação

A fundação demonstrativa foi executada no Codex Cloud. A implantação requer homologação, revisão de segurança e aprovação da etapa correspondente.

- Publicar o build estático via Cloudflare com fallback da SPA, TLS, cabeçalhos de segurança e ambientes separados.
- Provisionar PostgreSQL, Supabase Auth e buckets privados com RLS. Aplicar migrações primeiro em homologação e verificar recuperação antes de produção.
- Usar Docker Compose na Hostinger KVM 2 existente somente para componentes que precisem desse ambiente, com rede, nomes, volumes e limites de CPU e memória separados dos projetos da barbearia e do mercado.
- Usar o n8n existente após revisão dos recursos e com workflows, webhooks, credenciais e logs segregados. Processamento pesado e arquivos devem preferir serviços externos quando aprovados.
- Manter backups criptografados de banco, objetos e configuração, com retenção acordada. Testar restauração em ambiente isolado e registrar procedimentos de rollback, RPO e RTO antes da operação.
- Publicar por APIs oficiais mediante permissões, auditoria das plataformas, monitoramento de filas e revisão humana.
