# Histórico

## Etapa 001.2 — Homologação funcional

- Cabeçalho no fluxo da página, navegação no topo e rolagem lateral independente.
- Recuperação de gravação demonstrativa após dispensar o aviso de armazenamento inválido.
- Nginx atualizado para 1.30.9, com correções de pacotes Alpine e retirada dos módulos dinâmicos dispensáveis.
- Testes de rotas diretas, console, resoluções, rejeição, reagendamento e recuperação. Roteiro, capturas e registro de continuidade.

## Etapa 001.1 — Preparação da homologação na VPS

- Build multi-stage com Node.js LTS e runtime Nginx sem root, com fallback para a SPA e endpoint de saúde.
- Compose com rede dedicada, publicação no loopback e limites de recursos do runtime.
- Instalação e atualização por commit ou tag, verificação de saúde e rollback da imagem anterior.
- Guia da VPS e exemplo de proxy Caddy com autenticação sobre HTTPS.

## 0.1.0 — Etapa 001

- Layout responsivo com 13 módulos e seletor de empresas.
- Dashboard, gráficos, analytics e quatro perfis iniciais.
- Cadastro, edição e estratégia por empresa.
- Estúdio manual, calendário de janeiro de 2027, aprovação versionada e histórico.
- Persistência local validada e contratos para integrações futuras.
- Testes unitários e fluxos de navegador em desktop e celular.
