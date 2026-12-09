# Homologação do Marketing Hub IA na VPS

A Etapa 001.1 entrega a implantação do **MODO DEMONSTRAÇÃO** na Hostinger KVM 2. Execute os procedimentos na VPS somente após homologação. Use exclusivamente dados fictícios. O aplicativo guarda registros no `localStorage` por navegador e origem. A autenticação do proxy protege o acesso à SPA, enquanto a autenticação da aplicação e o isolamento multicliente ficam para a Etapa 002.

## Arquitetura

```text
Navegador → HTTPS com autenticação no Caddy do host (opcional)
          → 127.0.0.1:3000 da VPS → Nginx:8080 no container marketing-hub-ia
```

O build usa Node.js 24 LTS com `npm ci` e `npm run build`. As imagens base são fixadas por digest. O Nginx Alpine executa com UID/GID 101, sistema de arquivos somente leitura, diretório temporário em memória e sem capabilities Linux. Serve o build estático, responde em `/health` e entrega `index.html` nas rotas React. Arquivos ausentes sob `/assets/` retornam 404.

O Compose cria a rede `marketing-hub-ia_marketing` e publica a aplicação exclusivamente no loopback. O diagnóstico fornecido em 09/12/2026 indica 2 vCPUs, 6,7 GiB de RAM disponíveis, 93 GB livres e ausência de swap. O `mercado-n8n` usa `127.0.0.1:5678`, a rede `n8n_default` e cerca de 478 MiB. Caddy ainda precisa ser confirmado no host. Firewall, serviços existentes e portas 80/443 ficam fora dos comandos abaixo.

## Instalação inicial

Use uma conta de implantação com acesso ao Docker e ao repositório. A conta deve ter acesso de escrita ao diretório do clone e permissão de leitura dos listeners. Docker Engine com Compose v2 que suporte `up --wait`, Git, Bash, curl, tar, `ss` e `flock` são necessários. O Docker Engine da VPS deve manter o isolamento de portas de loopback. Confirme o diagnóstico de portas antes de cada instalação.

```bash
docker version
docker compose version
ss -ltn 'sport = :3000'
df -h /opt
free -h
```

A porta TCP 3000 precisa estar livre para a instalação inicial. Confirme também que `/opt/marketing-hub-ia` está livre para este clone. Substitua o valor abaixo pelo SHA completo da revisão homologada que contém estes scripts.

```bash
RELEASE='<SHA_COMPLETO_HOMOLOGADO>'
sudo install -d -m 0755 -o "$(id -u)" -g "$(id -g)" /opt/marketing-hub-ia
git clone https://github.com/wlima396/marketing-hub-ia.git /opt/marketing-hub-ia
cd /opt/marketing-hub-ia
git switch --detach "$RELEASE"
MARKETING_HUB_RELEASE="$RELEASE" docker compose config --quiet
./scripts/deploy.sh install "$RELEASE"
./scripts/healthcheck.sh
```

O script exporta somente arquivos rastreados do commit com `git archive`, gera a imagem local `marketing-hub-ia:<SHA>` e espera o healthcheck. Um primeiro deploy com falha remove o container do próprio serviço. Docker Hub, o registry do npm e os repositórios de pacotes do Alpine e do Nginx precisam estar acessíveis durante o primeiro build da Etapa 001.2. O runtime e os computadores dos usuários dispensam Node.js local.

## Atualização

Defina `REF_APROVADA` como o nome da branch ou tag do GitHub que contém a revisão aprovada e `RELEASE` como seu SHA completo revisado. Uma tag já disponível no clone também é aceita pelos scripts. Use um único clone operacional para manter o bloqueio de atualização e o histórico de rollback locais ao clone.

```bash
cd /opt/marketing-hub-ia
REF_APROVADA='<BRANCH_OU_TAG_APROVADA>'
RELEASE='<SHA_COMPLETO_HOMOLOGADO>'
git fetch origin "$REF_APROVADA"
git show --no-patch --oneline "$RELEASE"
git switch --detach "$RELEASE"
MARKETING_HUB_RELEASE="$RELEASE" docker compose config --quiet
./scripts/update.sh "$RELEASE"
./scripts/healthcheck.sh
```

O serviço ativo atende enquanto a imagem é construída, e a troca pode interromper requisições durante a recriação do container. O script reutiliza a imagem já construída para o SHA e tenta voltar à imagem ativa anterior se a nova versão falhar no start ou nas verificações. Registre o SHA anterior antes da atualização e preserve as duas imagens locais. Estes comandos pressupõem o mesmo contrato de Compose entre as versões. Se ele mudar, revise na homologação a compatibilidade da configuração com ambas as imagens antes da troca.

## Rollback

O script usa o SHA e o ID da imagem registrados em `.git/vps-deploy/previous` pelo último switch bem-sucedido. A imagem precisa continuar disponível localmente. Um rollback bem-sucedido registra como anterior a versão que acabou de sair, permitindo alternar entre ambas. Em caso de interrupção do processo antes do registro, use a imagem local da revisão anterior que o operador anotou com `./scripts/update.sh '<SHA_ANTERIOR>'`. Mantenha a configuração do Compose compatível com a imagem de destino. A troca de imagem preserva o armazenamento do navegador.

```bash
cd /opt/marketing-hub-ia
./scripts/rollback.sh
./scripts/healthcheck.sh
docker inspect -f '{{.Config.Image}} {{.State.Health.Status}}' marketing-hub-ia
```

## Saúde, rotas e reinicialização

```bash
cd /opt/marketing-hub-ia
./scripts/healthcheck.sh
curl --fail --silent --show-error http://127.0.0.1:3000/health
curl --fail --silent --show-error -o /dev/null http://127.0.0.1:3000/calendario
docker port marketing-hub-ia
docker inspect -f '{{.HostConfig.RestartPolicy.Name}} {{.State.Health.Status}}' marketing-hub-ia
docker logs --tail 50 marketing-hub-ia
docker info --format '{{.CgroupDriver}}'
docker inspect -f '{{.HostConfig.NanoCpus}} {{.HostConfig.Memory}} {{.HostConfig.PidsLimit}}' marketing-hub-ia
docker stats --no-stream marketing-hub-ia
```

Espere `ok`, `8080/tcp -> 127.0.0.1:3000` e `unless-stopped healthy`. A verificação compara o HTML de duas rotas profundas com a página inicial. Após configurar o proxy, abra também `/calendario` e `/empresas/nova` diretamente no navegador, com autenticação. Em janela de manutenção, `docker restart marketing-hub-ia` valida o retorno após reinício manual. Aguarde o status `healthy` e rode o script novamente. A política reinicia o processo após saída, mas um estado `unhealthy` sozinho não aciona reinício.

## Acesso protegido com Caddy

Confirme quem usa 80/443, a versão e onde o proxy roda, com `ss -ltnp`, `caddy version` e `systemctl status caddy` quando aplicável. O [exemplo de configuração](../deploy/caddy/Caddyfile.example) usa Caddy no host, diretiva `basic_auth` (Caddy 2.8+) e upstream `127.0.0.1:3000`. Um Caddy em container tem outro loopback e exige revisão do desenho de conectividade. Defina depois o domínio real e a resolução DNS com o responsável pela VPS.

Após autorização para o proxy, gere o hash interativamente com `caddy hash-password` e injete-o como `MARKETING_HUB_PASSWORD_HASH` no ambiente do serviço Caddy por configuração restrita fora do Git. O exemplo usa substituição de variável ao carregar o Caddyfile. Valide a configuração efetiva com `caddy validate --config <CADDYFILE>` no contexto que dispõe da variável antes de qualquer recarga. Use HTTPS e confirme HTTP 401 sem credenciais e HTTP 200 com a conta de homologação. Para evitar senha na linha de comando, execute o segundo curl com `--user homologador` e responda ao prompt.

```bash
curl -sS -o /dev/null -w '%{http_code}\n' https://homologacao.example.com/health
curl -sS -o /dev/null -w '%{http_code}\n' --user homologador https://homologacao.example.com/health
```

O exemplo é aplicado manualmente após aprovação. Durante a revisão, o acesso privado também pode usar túnel SSH autorizado com `ssh -N -L 127.0.0.1:3000:127.0.0.1:3000 usuario@vps`, seguido de `http://127.0.0.1:3000` no navegador local. Use uma origem de demonstração separada e mantenha credenciais, chaves e dados reais fora do aplicativo.

## Recursos e operação

| Componente | Planejamento |
| --- | --- |
| Nginx em execução | Estimativa inicial de 10–30 MiB de RAM sob tráfego leve. Limites de 128 MiB, 0,5 vCPU e 64 processos. |
| Build | Reserve cerca de 1–2 GiB de RAM e 2 GiB de disco para base Node, dependências e cache. A compilação pode usar as duas vCPUs e deve ocorrer em horário de baixa carga. |
| Logs | Até três arquivos de cerca de 10 MiB para o serviço. |

As estimativas e a aplicação efetiva dos limites por cgroups devem ser conferidas na VPS. Os limites configurados correspondem a 500000000 nanocpus, 134217728 bytes e 64 processos. Monitore memória e disco, especialmente sem swap e ao manter imagens de múltiplas revisões. Revise atualizações das imagens base e dependências em novos commits. Hosts, imagens e cache são pontos de disponibilidade distintos. Sem DNS e Caddy confirmados, valide pelo loopback ou túnel autorizado.

## Atualização candidata da Etapa 001.2

Confira a revisão instalada e a candidata em [Continuidade](CONTINUIDADE.md). Após aprovação, use `feature/001-2-homologacao` como `REF_APROVADA` no procedimento de atualização e o SHA candidato como `RELEASE`. Verifique o serviço pelo loopback e pelo domínio de homologação autenticado. A imagem fixa Nginx 1.30.9 via APK assinado e atualiza os pacotes do Alpine no build. Conserve a imagem homologada para rollback, pois uma reconstrução pode resolver revisões de pacotes Alpine mais recentes. Se houver regressão, execute o [rollback](#rollback) e repita as verificações local e autenticada.
