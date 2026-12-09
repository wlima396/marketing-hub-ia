# Marketing Hub IA

**Planejar. Criar. Publicar. Analisar. Crescer.**

Fundação da plataforma de marketing para múltiplas empresas. A Etapa 001 permite cadastrar perfis, editar estratégias, criar conteúdos, revisar versões e organizar um calendário demonstrativo. A interface identifica os dados simulados com **MODO DEMONSTRAÇÃO**.

## Executar

Requer Node.js 22.12 ou superior e npm. Compatível com os comandos abaixo em Linux, PowerShell e Prompt de Comando.

```shell
npm ci
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). O piloto demonstrativo abre na Nutri Marcela. Use o seletor para alternar entre empresas. O calendário começa em janeiro de 2027.

## Homologação na VPS

A Etapa 001.1 prepara o build React em Docker com Nginx, disponível no loopback da VPS. A aplicação continua em **MODO DEMONSTRAÇÃO**. O acesso remoto poderá usar HTTPS com autenticação no proxy após homologação. Consulte [instalação, atualização, rollback e verificação de saúde](docs/VPS_DEPLOYMENT.md).

## Homologação funcional

A Etapa 001.2 revisa os 13 módulos, corrige o cabeçalho e testa navegação e dados demonstrativos no build Docker. Consulte o [roteiro de homologação](docs/HOMOLOGACAO_001.md), as [evidências](docs/TEST_REPORT.md) e o [registro de continuidade](docs/CONTINUIDADE.md).

## Verificar

```shell
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

O Playwright registra capturas em `test-results/`. Para usar um Chromium já instalado, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE` com o caminho do executável. O script `npm run format` aplica Prettier.

## Estrutura

| Caminho                                           | Responsabilidade                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/app.tsx`, `src/pages/`                       | Navegação, dashboard, edição de perfis e fluxo editorial               |
| `src/domain.ts`, `src/data.ts`, `src/context.tsx` | Validação, transições, repositório local e contexto de empresa         |
| `src/integrations.ts`                             | Contratos para autorização, IA, CRM, publicação, métricas e automações |
| `src/style.css`, `src/ui.tsx`                     | Identidade visual, componentes e responsividade                        |
| `tests/`                                          | Vitest e Playwright                                                    |
| `docs/`, `supabase/`, `workflows/`, `templates/`  | Documentação e espaços de evolução                                     |

React, TypeScript strict, Vite, Tailwind CSS, React Router, Lucide, Recharts e Zod. Vitest, Playwright, ESLint e Prettier cobrem a verificação e manutenção.

## Limitações

O armazenamento é local ao navegador e aceita apenas dados fictícios e não sensíveis. O seletor organiza a demonstração por empresa, e todos os dados locais continuam acessíveis a quem controla o navegador. Autenticação, RLS, APIs, publicação, sincronização e IA real estão previstas para etapas futuras. Consulte [arquitetura](docs/ARCHITECTURE.md), [segurança](docs/SECURITY.md) e [resultados de testes](docs/TEST_REPORT.md).
