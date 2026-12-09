import { z } from "zod";
export const roles = [
  "SUPER_ADMIN",
  "CLIENT_ADMIN",
  "EDITOR",
  "VIEWER",
] as const;
export type Role = (typeof roles)[number];
export interface Membership {
  tenant_id: string;
  userId: string;
  role: Role;
}
export const platforms = [
  "Instagram",
  "Facebook",
  "TikTok",
  "YouTube",
  "WhatsApp Business",
] as const;
export const formats = [
  "Post estático",
  "Carrossel",
  "Reels",
  "Stories",
  "Vídeo para TikTok",
  "Publicação para Facebook",
  "YouTube Shorts",
] as const;
export const statuses = [
  "Rascunho",
  "Em revisão",
  "Aguardando aprovação",
  "Alterações solicitadas",
  "Aprovado",
  "Agendado",
  "Publicando",
  "Publicado",
  "Falha na publicação",
  "Cancelado",
] as const;
export type Status = (typeof statuses)[number];
export const companyFields = {
  name: "Nome comercial",
  segment: "Segmento",
  description: "Descrição",
  location: "Localização",
  logo: "Logotipo (URL HTTPS)",
  color: "Cor principal",
  palette: "Paleta complementar",
  audience: "Público-alvo",
  persona: "Perfil do cliente ideal",
  tone: "Tom de comunicação",
  products: "Produtos e serviços",
  advantages: "Diferenciais",
  goals: "Objetivos comerciais",
  social: "Perfis em redes sociais",
};
const short = z.string().trim().max(180);
const long = z.string().trim().max(5000);
export const companyInput = z.object({
  name: short.min(2),
  segment: short.min(2),
  description: long,
  location: short,
  logo: z.union([z.literal(""), z.url({ protocol: /^https$/ })]),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  palette: short,
  audience: long,
  persona: long,
  tone: long,
  products: long,
  advantages: long,
  goals: long,
  social: long,
  active: z.boolean(),
});
export type CompanyInput = z.infer<typeof companyInput>;
export type Company = CompanyInput & { tenant_id: string };
export const strategyFields = {
  goals: "Objetivos",
  audience: "Público-alvo",
  persona: "Persona",
  positioning: "Posicionamento",
  tone: "Tom de comunicação",
  pillars: "Pilares de conteúdo",
  frequency: "Frequência",
  timing: "Dias e horários prioritários",
  formats: "Formatos recomendados",
  campaigns: "Campanhas",
  indicators: "Indicadores de sucesso",
  recommendations: "Recomendações estratégicas",
};
export const strategyInput = z.object({
  goals: long,
  audience: long,
  persona: long,
  positioning: long,
  tone: long,
  pillars: long,
  frequency: long,
  timing: long,
  formats: long,
  campaigns: long,
  indicators: long,
  recommendations: long,
});
export type Strategy = z.infer<typeof strategyInput> & { tenant_id: string };
export const contentFields = {
  title: "Título",
  theme: "Tema",
  goal: "Objetivo",
  audience: "Público-alvo",
  hook: "Gancho inicial",
  caption: "Legenda",
  hashtags: "Hashtags",
  cta: "Chamada para ação",
  script: "Roteiro",
  notes: "Observações",
};
export const contentInput = z.object({
  platform: z.enum(platforms),
  format: z.enum(formats),
  title: short.min(2),
  theme: short,
  goal: long,
  audience: long,
  hook: long,
  caption: long,
  hashtags: long,
  cta: long,
  script: long,
  notes: long,
});
export type ContentInput = z.infer<typeof contentInput>;
export const audit = z.object({
  at: z.iso.datetime(),
  actor: short,
  action: short,
  note: long,
  version: z.number().int().positive(),
});
export const contentSchema = contentInput.extend({
  id: z.string(),
  tenant_id: z.string(),
  author: short,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  version: z.number().int().positive(),
  status: z.enum(statuses),
  history: z.array(audit),
  approval: z
    .object({
      actor: short,
      at: z.iso.datetime(),
      version: z.number().int().positive(),
    })
    .optional(),
  plannedAt: z.iso.datetime().optional(),
});
export type Content = z.infer<typeof contentSchema>;
export const demoActor = "Equipe editorial • demonstração";
export function editContent(
  content: Content,
  input: ContentInput,
  at: string,
): Content {
  const updated = contentInput.parse(input);
  if (
    Object.keys(updated).every(
      (key) =>
        updated[key as keyof ContentInput] ===
        content[key as keyof ContentInput],
    )
  )
    return content;
  const version = content.version + 1;
  return {
    ...content,
    ...updated,
    version,
    updatedAt: at,
    status: "Rascunho",
    approval: undefined,
    plannedAt: undefined,
    history: [
      ...content.history,
      {
        at,
        actor: demoActor,
        action: "Editado • nova aprovação necessária",
        note: "",
        version,
      },
    ],
  };
}
export const actions = {
  review: {
    from: ["Rascunho", "Alterações solicitadas"],
    to: "Em revisão",
    label: "Enviar para revisão",
  },
  submit: {
    from: ["Rascunho", "Em revisão", "Alterações solicitadas"],
    to: "Aguardando aprovação",
    label: "Solicitar aprovação",
  },
  approve: { from: ["Aguardando aprovação"], to: "Aprovado", label: "Aprovar" },
  change: {
    from: ["Aguardando aprovação", "Em revisão"],
    to: "Alterações solicitadas",
    label: "Solicitar alterações",
  },
  reject: {
    from: ["Aguardando aprovação"],
    to: "Cancelado",
    label: "Rejeitar",
  },
  schedule: {
    from: ["Aprovado", "Agendado"],
    to: "Agendado",
    label: "Agendar",
  },
  unschedule: {
    from: ["Agendado"],
    to: "Aprovado",
    label: "Desfazer agendamento",
  },
} satisfies Record<string, { from: Status[]; to: Status; label: string }>;
export type Action = keyof typeof actions;
export function can(content: Content, action: Action) {
  return (actions[action].from as Status[]).includes(content.status);
}
export function transition(
  content: Content,
  action: Action,
  at: string,
  note = "",
  plannedAt?: string,
): Content {
  if (!can(content, action))
    throw Error("Ação indisponível para o status atual.");
  const observation = long.parse(note);
  if ((action === "change" || action === "reject") && !observation)
    throw Error("Informe o motivo da decisão.");
  if (
    action === "schedule" &&
    (content.approval?.version !== content.version ||
      !z.iso.datetime().safeParse(plannedAt).success)
  )
    throw Error("A versão precisa de aprovação e horário válido.");
  return {
    ...content,
    status: actions[action].to,
    updatedAt: at,
    approval:
      action === "approve"
        ? { actor: demoActor, at, version: content.version }
        : content.approval,
    plannedAt: action === "schedule" ? plannedAt : undefined,
    history: [
      ...content.history,
      {
        at,
        actor: demoActor,
        action: actions[action].label,
        note: observation,
        version: content.version,
      },
    ],
  };
}
export const timeZone = "America/Sao_Paulo";
export const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone,
  }).format(new Date(iso));
export function localSlot(iso: string) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
  return parts.replace(" ", "T");
}
export function slotToIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))
    throw Error("Informe data e horário válidos.");
  const wallTime = new Date(value + "Z").getTime();
  if (!Number.isFinite(wallTime))
    throw Error("Informe data e horário válidos.");
  let instant = wallTime;
  for (let i = 0; i < 3; i++) {
    const represented = new Date(
      localSlot(new Date(instant).toISOString()) + "Z",
    ).getTime();
    if (represented === wallTime) break;
    instant += wallTime - represented;
  }
  const result = new Date(instant).toISOString();
  if (localSlot(result) !== value)
    throw Error("O horário escolhido não existe em São Paulo.");
  return result;
}
