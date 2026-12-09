# Homologação funcional da Etapa 001

A Etapa 001.2 revisa a fundação demonstrativa e a implantação da Etapa 001.1. A decisão sobre a versão candidata cabe ao responsável pela homologação. Use exclusivamente registros fictícios.

| Módulo | Roteiro de homologação |
| --- | --- |
| Visão geral | Compare indicadores por empresa e período. Confira o banner no carregamento, na rolagem e ao voltar de outro módulo. |
| Empresas | Cadastre, edite e desative empresa fictícia. Busque por nome e segmento, recarregue e confira o estado do formulário e da listagem. |
| Estratégia de marketing | Edite a persona e alterne entre duas empresas. Consulte os campos salvos após recarregar. |
| Estúdio criativo | Crie e edite um rascunho. Abra um conteúdo de outra empresa e confira a mensagem de indisponibilidade. |
| Calendário editorial | Alterne mês e semana, filtre por rede e formato, abra um dia e agende uma versão aprovada. |
| Aprovações | Solicite mudanças, rejeite com motivo e aprove uma versão. Edite após aprovação e confirme que é necessário aprovar de novo. |
| Publicações | Consulte a fila de agendamentos fictícios. Reagende e confirme que o novo horário de São Paulo persiste. |
| Analytics | Alterne indicador e categoria. Confira gráfico, ranking e ausência de séries quando a empresa não tem dados. |
| Clientes e leads | Abra o módulo e confira a indicação de etapa futura. |
| Redes sociais | Abra os perfis demonstrativos e confira o estado vazio para empresa sem perfil. |
| Automações | Confira a indicação de etapa futura. |
| Relatórios | Confira a indicação de etapa futura. |
| Configurações | Confira a indicação de etapa futura e a navegação pelo menu em janela de altura reduzida. |

## Problemas corrigidos

- O cabeçalho sticky encobria a parte visível do banner ao rolar. O cabeçalho agora participa do fluxo, e a mudança de página reposiciona o conteúdo no topo. O menu lateral mantém rolagem própria, com o fundo travado quando o menu móvel está aberto.
- Após dispensar o aviso de armazenamento inválido, o primeiro salvamento voltava a tentar ler a cópia corrompida. O estado de recuperação agora permanece até a próxima gravação bem-sucedida.

## Capturas

As imagens comparam o mesmo ponto de rolagem para mostrar a área que o cabeçalho cobria.

| Resolução | Antes | Depois |
| --- | --- | --- |
| 1366 × 768 | [Captura](screenshots/homologacao-antes-1366.webp) | [Captura](screenshots/homologacao-depois-1366.webp) |
| 390 × 844 | [Captura](screenshots/homologacao-antes-390.webp) | [Captura](screenshots/homologacao-depois-390.webp) |

Consulte os [resultados executados](TEST_REPORT.md) e [a sequência de entrega](CONTINUIDADE.md).
