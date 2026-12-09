# Implantação

## Homologação da Etapa 001.1

A Hostinger KVM 2 receberá a SPA demonstrativa após aprovação. Docker Compose executa o Nginx em rede própria, com publicação em `127.0.0.1:3000`. Um exemplo separado prevê Caddy com autenticação e HTTPS. O [guia da VPS](VPS_DEPLOYMENT.md) descreve instalação por SHA, teste de saúde, atualização e rollback.

## Estratégia para etapas futuras

A fundação demonstrativa foi executada no Codex Cloud. A implantação requer homologação, revisão de segurança e aprovação da etapa correspondente.

- Considerar publicar o build estático de produção via Cloudflare com fallback da SPA, TLS, cabeçalhos de segurança e ambientes separados.
- Provisionar PostgreSQL, Supabase Auth e buckets privados com RLS. Aplicar migrações primeiro em homologação e verificar recuperação antes de produção.
- Usar Docker Compose na Hostinger KVM 2 existente somente para componentes que precisem desse ambiente, com rede, nomes, volumes e limites de CPU e memória separados dos projetos da barbearia e do mercado.
- Usar o n8n existente após revisão dos recursos e com workflows, webhooks, credenciais e logs segregados. Processamento pesado e arquivos devem preferir serviços externos quando aprovados.
- Manter backups criptografados de banco, objetos e configuração, com retenção acordada. Testar restauração em ambiente isolado e registrar procedimentos de rollback, RPO e RTO antes da operação.
- Publicar por APIs oficiais mediante permissões, auditoria das plataformas, monitoramento de filas e revisão humana.
