import type {
  Company,
  Content,
  ContentInput,
  Membership,
  Role,
  Strategy,
  platforms,
} from "./domain";
type Platform = (typeof platforms)[number];
export type TenantContext = { tenant_id: string; actorId: string };
export interface Authorization {
  require(
    context: TenantContext,
    allowed: readonly Role[],
  ): Promise<Membership>;
}
export interface SocialConnection extends TenantContext {
  id: string;
  platform: Platform;
  externalId: string;
  permissions: string[];
  status: "pending" | "connected" | "expired" | "revoked";
  expiresAt?: string;
}
export interface Publication extends TenantContext {
  id: string;
  contentId: string;
  approvedVersion: number;
  connectionId: string;
  scheduledAt: string;
  duplicateKey: string;
  externalId?: string;
  attempts: {
    at: string;
    result: "sent" | "failed";
    errorCode?: string;
    retryAt?: string;
  }[];
}
export interface Lead extends TenantContext {
  id: string;
  name: string;
  source: string;
  campaignId?: string;
  platform?: Platform;
  firstContactAt: string;
  status: "novo" | "em atendimento" | "convertido" | "arquivado";
  interest: string;
  serviceHistory: { at: string; summary: string }[];
  convertedAt?: string;
}
export interface Campaign extends TenantContext {
  id: string;
  name: string;
  startsAt: string;
  endsAt: string;
  objective: string;
}
export interface Metric extends TenantContext {
  name: string;
  date: string;
  platform: Platform;
  value: number | null;
  reason?: string;
}
export type Workflow =
  | "planejamento"
  | "conteúdo"
  | "avaliação"
  | "aprovação"
  | "agendamento"
  | "publicação"
  | "métricas"
  | "relatórios"
  | "oportunidades"
  | "falhas"
  | "leads"
  | "comercial";
export interface WebhookRequest {
  eventId: string;
  timestamp: string;
  signature: string;
  rawBody: string;
}
export interface AutomationEvent<T> extends TenantContext {
  workflow: Workflow;
  idempotencyKey: string;
  payload: T;
}
export interface WebhookGateway {
  verifyAndRecord<T>(request: WebhookRequest): Promise<AutomationEvent<T>>;
}
export interface AiStrategist {
  plan(
    context: TenantContext,
    company: Company,
    month: string,
  ): Promise<Strategy>;
}
export interface AiContentCreator {
  create(context: TenantContext, brief: ContentInput): Promise<ContentInput>;
}
export interface AiCreative {
  prepare(
    context: TenantContext,
    content: Content,
  ): Promise<{ assetId: string; type: "image" | "video" | "template" }[]>;
}
export interface AiContentReviewer {
  review(
    context: TenantContext,
    content: Content,
  ): Promise<{
    strategicScore: number;
    criteria: Record<string, number>;
    improvements: string[];
    risks: string[];
  }>;
}
export interface AiGrowthAnalyst {
  analyze(
    context: TenantContext,
    metrics: Metric[],
  ): Promise<{ findings: string[]; recommendations: string[] }>;
}
export interface AiCompliance {
  flag(
    context: TenantContext,
    content: Content,
  ): Promise<{ flags: string[]; humanReviewRequired: boolean }>;
}
