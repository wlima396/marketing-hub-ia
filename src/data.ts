import { z } from "zod";
import {
  companyInput,
  contentSchema,
  contentInput,
  strategyInput,
  transition,
  slotToIso,
  demoActor,
  type Company,
  type CompanyInput,
  type Strategy,
  type Content,
  type ContentInput,
} from "./domain";

export const blankCompany: CompanyInput = {
  name: "",
  segment: "",
  description: "",
  location: "",
  logo: "",
  color: "#329477",
  palette: "",
  audience: "",
  persona: "",
  tone: "",
  products: "",
  advantages: "",
  goals: "",
  social: "",
  active: true,
};
const companies: Company[] = [
  {
    ...blankCompany,
    tenant_id: "nutri",
    name: "Nutri Marcela",
    segment: "Nutrição",
    description: "Marcela Silva de Oliveira • Nutricionista",
    audience: "Mulheres",
    tone: "Profissional, educativo e acolhedor",
    products: "Atendimento nutricional online com foco em emagrecimento",
    advantages: "Disponibilidade para gravar vídeos",
    goals:
      "Atrair seguidores, fortalecer autoridade profissional e converter contatos em consultas.",
    social: "Instagram · @nutrimarcela.oliveira",
  },
  {
    ...blankCompany,
    tenant_id: "barbearia",
    name: "Barbearia Dom Araújo",
    segment: "Barbearia",
    products: "Corte: R$ 40 | Barba: R$ 30 | Corte com barba: R$ 70",
    goals: "Aumentar agendamentos, atrair e fidelizar clientes.",
    color: "#9D6242",
  },
  {
    ...blankCompany,
    tenant_id: "mercado",
    name: "Mercado Vila Fátima",
    segment: "Supermercado",
    palette: "Vermelho, amarelo e preto",
    color: "#B83535",
    goals: "Divulgar ofertas, aumentar vendas e atrair clientes.",
  },
  {
    ...blankCompany,
    tenant_id: "restaurante",
    name: "Restaurante Demo",
    segment: "Alimentação",
    description: "Empresa demonstrativa para futura operação.",
    goals: "Divulgar cardápio, atrair clientes e aumentar pedidos.",
    color: "#7662A9",
  },
];
export function defaultStrategy(company: Company): Strategy {
  return {
    tenant_id: company.tenant_id,
    goals: company.goals,
    audience: company.audience,
    persona: company.persona,
    positioning: company.description,
    tone: company.tone,
    pillars: "",
    frequency: "",
    timing: "",
    formats: "",
    campaigns: "",
    indicators: "",
    recommendations: "",
  };
}
const strategies: Strategy[] = companies.map((company) => ({
  ...defaultStrategy(company),
  ...(company.tenant_id === "nutri"
    ? {
        persona:
          "Persona demonstrativa: mulher interessada em hábitos alimentares sustentáveis.",
        positioning:
          "Nutrição acolhedora com orientação prática para a rotina.",
        pillars:
          "Educação nutricional, planejamento alimentar e rotina de atendimento online.",
        frequency: "3 publicações semanais no piloto",
        timing: "Terças, quartas e quintas a partir das 18h",
        formats: "Reels, carrosséis e Stories",
        campaigns: "Janeiro de 2027 • hábitos para uma rotina possível",
        indicators: "Alcance educativo e contatos interessados em consultas.",
        recommendations:
          "Revisar cada peça conforme as normas do CFN. Evitar promessas de resultado, antes e depois e dados de pacientes.",
      }
    : {}),
}));
export const blankContent: ContentInput = {
  platform: "Instagram",
  format: "Carrossel",
  title: "",
  theme: "",
  goal: "",
  audience: "",
  hook: "",
  caption: "",
  hashtags: "",
  cta: "",
  script: "",
  notes: "",
};
export function newContent(
  tenant_id: string,
  input: ContentInput,
  at = new Date().toISOString(),
): Content {
  return {
    ...contentInput.parse(input),
    tenant_id,
    id: crypto.randomUUID(),
    status: "Rascunho",
    author: demoActor,
    createdAt: at,
    updatedAt: at,
    version: 1,
    history: [
      { at, actor: demoActor, action: "Rascunho criado", note: "", version: 1 },
    ],
  };
}
const seedAt = "2026-12-08T12:00:00.000Z";
const seeds = [
  [
    "nutri",
    "Hábitos possíveis para começar janeiro",
    "Carrossel",
    "2027-01-05T18:00",
  ],
  ["nutri", "Como planejar refeições na rotina", "Reels", "2027-01-06T19:00"],
  ["nutri", "Perguntas sobre consulta online", "Stories", "2027-01-07T18:30"],
  ["nutri", "Planejamento alimentar da semana", "Carrossel", ""],
  ["barbearia", "Cuidados com a barba no verão", "Reels", "2027-01-12T18:00"],
  [
    "mercado",
    "Ideias para organizar as compras",
    "Carrossel",
    "2027-01-13T18:00",
  ],
  [
    "restaurante",
    "Conheça nossa proposta de cardápio",
    "Post estático",
    "2027-01-14T18:00",
  ],
] as const;
const contents = seeds.map(([tenant, title, format, slot], index) => {
  const draft = {
    ...newContent(
      tenant,
      {
        ...blankContent,
        title,
        format,
        caption: "Peça demonstrativa para planejamento editorial.",
      },
      seedAt,
    ),
    id: "demo-" + index,
  };
  const submitted = transition(draft, "submit", seedAt);
  return slot
    ? transition(
        transition(submitted, "approve", seedAt),
        "schedule",
        seedAt,
        "",
        slotToIso(slot),
      )
    : submitted;
});
const dbSchema = z.object({
  companies: z.array(companyInput.extend({ tenant_id: z.string() })).min(1),
  strategies: z.array(strategyInput.extend({ tenant_id: z.string() })),
  contents: z.array(contentSchema),
});
export type Database = z.infer<typeof dbSchema>;
export const initial: Database = { companies, strategies, contents };
export interface DemoRepository {
  read(): Database;
  write(data: Database): void;
}
export const storageKey = "marketing-hub-ia.demo.v1";
export function createLocalRepository(
  storage: Pick<Storage, "getItem" | "setItem">,
): DemoRepository {
  return {
    read() {
      const raw = storage.getItem(storageKey);
      return raw ? dbSchema.parse(JSON.parse(raw)) : structuredClone(initial);
    },
    write(data) {
      storage.setItem(storageKey, JSON.stringify(dbSchema.parse(data)));
    },
  };
}
export function saveCompany(
  db: Database,
  input: CompanyInput,
  id?: string,
): Database {
  const data = companyInput.parse(input);
  if (id && !db.companies.some((company) => company.tenant_id === id))
    throw Error("Empresa não encontrada.");
  const company = { ...data, tenant_id: id ?? crypto.randomUUID() };
  return {
    ...db,
    companies: id
      ? db.companies.map((item) => (item.tenant_id === id ? company : item))
      : [...db.companies, company],
  };
}
export function saveStrategy(
  db: Database,
  tenant: string,
  input: Omit<Strategy, "tenant_id">,
): Database {
  return {
    ...db,
    strategies: [
      ...db.strategies.filter((item) => item.tenant_id !== tenant),
      { ...strategyInput.parse(input), tenant_id: tenant },
    ],
  };
}
export function saveContent(
  db: Database,
  tenant: string,
  content: Content,
): Database {
  if (
    content.tenant_id !== tenant ||
    !db.companies.some((company) => company.tenant_id === tenant)
  )
    throw Error("Conteúdo fora do contexto da empresa.");
  const existing = db.contents.find((item) => item.id === content.id);
  if (existing && existing.tenant_id !== tenant)
    throw Error("Identificador já utilizado.");
  return {
    ...db,
    contents: existing
      ? db.contents.map((item) => (item.id === content.id ? content : item))
      : [...db.contents, content],
  };
}
