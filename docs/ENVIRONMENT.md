# Ambiente de desenvolvimento

A Etapa 001 foi desenvolvida no Codex Cloud em Linux. Use Node.js 22.12 ou superior, npm, Git e Chromium para os testes de navegador. As instruções do README são portáveis para Windows, exceto a sintaxe do shell usada para definir variáveis.

Repositório privado `wlima396/marketing-hub-ia`. Na inspeção inicial, o clone estava vazio e a branch padrão configurada no GitHub era `main`, sem referência. A referência foi inicializada com um commit vazio para permitir o PR da branch `feature/001-fundacao`. O código da fundação segue pela branch de revisão.

No Cloud, o Vite escuta em `0.0.0.0:3000`. O preview autenticado referencia essa porta. Localmente, use `npm run dev` e acesse `http://localhost:3000`.

Em ambientes que bloqueiem o cache padrão do npm, aponte `npm_config_cache` para um diretório gravável. Use `npm ci` para reproduzir as versões do lockfile. Mantenha arquivos com credenciais e os resultados temporários fora do Git.
