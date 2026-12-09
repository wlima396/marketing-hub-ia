# Continuidade do Marketing Hub IA

## Estado em 09/12/2026

O repositório oficial é [wlima396/marketing-hub-ia](https://github.com/wlima396/marketing-hub-ia). A aplicação permanece em **MODO DEMONSTRAÇÃO**. A Etapa 001.2 aguarda homologação e aprovação para entrega na VPS. O piloto da Nutri Marcela tem meta de 05/01/2027 e depende das etapas aprovadas.

| Revisão | Branch | PR | Situação |
| --- | --- | --- | --- |
| `18ec12bfe01fcb74d1f106843a1d9ada20b10e51` | `feature/001-fundacao` | [#1](https://github.com/wlima396/marketing-hub-ia/pull/1) | Fundação em revisão, base `main`. |
| `3967727b128a0af1b85209fa81c696e23cb24fdc` | `feature/001-1-deploy-vps` | [#2](https://github.com/wlima396/marketing-hub-ia/pull/2) | Revisão instalada na VPS conforme diagnóstico fornecido pelo operador. |
| `a7506e7a0eb21f165fcf2bf81b761078184d240f` | `feature/001-2-homologacao` | [#3](https://github.com/wlima396/marketing-hub-ia/pull/3) | Revisão candidata à próxima implantação. O PR também contém documentação e evidências. |

Segundo o operador, a VPS Hostinger usa Ubuntu 24.04.5 LTS, Docker, Nginx e Caddy. O clone está em `/opt/marketing-hub-ia`. O domínio é `marketinghubia.duckdns.org`. Foram observados HTTP 401 sem credenciais, HTTP 200 com autenticação, serviço saudável, cerca de 2,4 MiB de RAM em repouso e `mercado-n8n` ativo. A Etapa 001.2 foi testada no Cloud e não acessou esse ambiente.

## Decisões registradas

- Etapa 001. A SPA usa armazenamento local e dados fictícios. A seleção por empresa e o histórico demonstram fluxos que receberão autorização e persistência no servidor na Etapa 002.
- Etapa 001.1. Docker serve o build estático por Nginx sem root. O Compose publica apenas no loopback, e o Caddy existente controla o acesso remoto.
- Etapa 001.2. O runtime passou para Nginx 1.30.9 e os pacotes Alpine receberam correções. O cabeçalho volta a rolar com a página. A navegação inicia no topo do destino e o menu lateral rola separadamente. Dispensar um aviso de armazenamento corrompido mantém disponível a recuperação ao salvar.
- GitHub mantém o código e o histórico oficial. Google Drive destina-se a documentação, prompts e backups versionados. Para backup do código, exporte do Git uma revisão aprovada e exclua `node_modules`, credenciais, arquivos de ambiente reais e dados de clientes. Nenhum envio ao Drive é necessário para retomar a revisão.

## Retomar em qualquer computador

Para homologar no navegador, use a prévia privada fornecida na entrega ou o domínio protegido da VPS com a conta fornecida pelo operador. As origens guardam dados locais separados. Para desenvolvimento, use Git, Node.js 22.12+ e npm no computador ou em um ambiente Cloud.

```bash
git clone --branch feature/001-2-homologacao https://github.com/wlima396/marketing-hub-ia.git
cd marketing-hub-ia
npm ci
npm run dev
```

Abra `http://localhost:3000`. Consulte o [relatório de testes](TEST_REPORT.md) e as [instruções da VPS](VPS_DEPLOYMENT.md) para reproduzir a validação.

## Atualizar e reverter

Após autorização, confirme a revisão instalada, preserve sua imagem e execute a atualização por SHA descrita no [guia da VPS](VPS_DEPLOYMENT.md). Verifique saúde, rota direta e respostas do proxy com e sem autenticação. Em caso de regressão, execute `./scripts/rollback.sh` no clone operacional e repita `./scripts/healthcheck.sh`. O rollback usa a última imagem anterior registrada.

## Pendências

- Revisar as evidências e aprovar o PR #3. Se os PRs forem integrados em sequência, verifique a base dos PRs restantes antes da revisão de merge.
- Autorizar a atualização da VPS e confirmar saúde, limites com cgroups, acesso protegido e revisão publicada.
- Após homologação, definir o ambiente de teste da Etapa 002, modelar usuários e empresas, autenticar no servidor e validar permissões e RLS com testes de isolamento. Planejar migração, recuperação e tratamento de dados antes de usar informações reais.
