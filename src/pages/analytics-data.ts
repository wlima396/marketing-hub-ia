export const sampleRankings: Record<
  string,
  { title: string; format: string; reach: number }[]
> = {
  nutri: [
    {
      title: "Três ideias para organizar as refeições",
      format: "Carrossel",
      reach: 5230,
    },
    { title: "Como montar uma lista de compras", format: "Reels", reach: 3910 },
    {
      title: "Dúvidas sobre atendimento online",
      format: "Stories",
      reach: 1840,
    },
  ],
  barbearia: [
    {
      title: "Cuidados com a barba entre cortes",
      format: "Reels",
      reach: 4140,
    },
    {
      title: "Referências para o próximo corte",
      format: "Carrossel",
      reach: 2800,
    },
  ],
  mercado: [
    {
      title: "Como organizar suas compras da semana",
      format: "Carrossel",
      reach: 6520,
    },
    { title: "Hortifruti por estação", format: "Reels", reach: 4110 },
  ],
  restaurante: [
    { title: "Ideias para escolher o almoço", format: "Reels", reach: 2360 },
    { title: "Bastidores da cozinha", format: "Stories", reach: 1170 },
  ],
};
export const unavailableMetrics = [
  "Curtidas",
  "Comentários",
  "Compartilhamentos",
  "Salvamentos",
  "Visualizações",
  "Retenção de vídeos",
  "Cliques em links",
  "Contatos recebidos",
];
