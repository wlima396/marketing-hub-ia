# Arquitetura da Etapa 001

A SPA React usa React Router para navegação. A camada de contexto chama operações de domínio e o repositório demonstrativo. Zod valida formulários e a leitura e escrita de registros. Na troca de empresa, cada página operacional recebe os registros do `tenant_id` selecionado. A página Empresas funciona como cadastro administrativo da demonstração.

```mermaid
flowchart LR
  UI[Rotas e formulários] --> C[Contexto de empresa]
  C --> D[Regras de domínio e validação]
  C --> R[Repositório demonstrativo]
  R --> S[localStorage]
```

O conteúdo guarda autor demonstrativo, versão, histórico, estado editorial, aprovação e horário UTC. A conversão e exibição usam America/Sao_Paulo. Editar campos editoriais invalida a aprovação e remove o agendamento. Só é possível agendar uma versão aprovada. Publicando, publicado e falha integram o modelo para a futura fila.

Na Etapa 002, substituir o adaptador síncrono por serviços assíncronos autorizados. Manter FK para `tenant_id` e vínculos de usuário com empresa. Exigir RLS para tabelas e Storage, com testes por papel. Operações privilegiadas e mutações sequenciais da fila devem rodar no servidor em transações, com versionamento e idempotência.

Os contratos em `src/integrations.ts` cobrem os seis módulos de IA, métricas ausentes, eventos assinados, CRM, campanhas e publicação por APIs oficiais. A futura nota estratégica deve ser validada entre 0 e 100 e comunicar a avaliação de critérios, sem estimar probabilidade de resultados.

Hospedagem planejada para a SPA no Cloudflare, Supabase gerenciado para banco, Auth e Storage, e serviços leves e isolados na VPS existente quando aprovados. Consulte [implantação](DEPLOYMENT.md).
