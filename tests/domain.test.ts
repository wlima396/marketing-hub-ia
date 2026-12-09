import { describe, expect, it } from "vitest";
import {
  blankCompany,
  blankContent,
  createLocalRepository,
  initial,
  newContent,
  saveCompany,
  saveContent,
  storageKey,
} from "../src/data";
import { editContent, localSlot, slotToIso, transition } from "../src/domain";
const now = "2026-12-08T12:00:00.000Z";
const draft = () =>
  newContent("nutri", { ...blankContent, title: "Título demo" }, now);
const approved = () =>
  transition(transition(draft(), "submit", now), "approve", now);
describe("Regras editoriais", () => {
  it("impede agendamento direto e rejeição sem motivo", () => {
    expect(() =>
      transition(draft(), "schedule", now, "", "2027-01-05T21:00:00.000Z"),
    ).toThrow();
    expect(() =>
      transition(transition(draft(), "submit", now), "reject", now),
    ).toThrow("motivo");
  });
  it("registra alterações, rejeição e versão aprovada", () => {
    const sent = transition(draft(), "submit", now);
    expect(
      transition(sent, "change", now, "Revisar texto").history.at(-1)?.note,
    ).toBe("Revisar texto");
    expect(transition(sent, "reject", now, "Fora da campanha").status).toBe(
      "Cancelado",
    );
    expect(approved().approval?.version).toBe(1);
  });
  it("invalida aprovação e agenda quando muda o conteúdo e permite reaprovar", () => {
    const first = approved();
    const scheduled = transition(
      first,
      "schedule",
      now,
      "",
      slotToIso("2027-01-05T18:00"),
    );
    const edited = editContent(
      scheduled,
      { ...scheduled, title: "Título revisado" },
      now,
    );
    expect(edited).toMatchObject({
      version: 2,
      status: "Rascunho",
      approval: undefined,
      plannedAt: undefined,
    });
    expect(
      transition(transition(edited, "submit", now), "approve", now).approval
        ?.version,
    ).toBe(2);
    expect(editContent(first, first, now)).toBe(first);
  });
  it("permite reagendar ou retirar da agenda mantendo a aprovação", () => {
    const scheduled = transition(
      approved(),
      "schedule",
      now,
      "",
      slotToIso("2027-01-05T18:00"),
    );
    const next = transition(
      scheduled,
      "schedule",
      now,
      "",
      slotToIso("2027-01-06T19:00"),
    );
    expect(localSlot(next.plannedAt!)).toBe("2027-01-06T19:00");
    expect(transition(next, "unschedule", now)).toMatchObject({
      status: "Aprovado",
      plannedAt: undefined,
      approval: { version: 1 },
    });
  });
  it("converte horários de São Paulo e rejeita datas impossíveis", () => {
    expect(slotToIso("2027-01-05T18:00")).toBe("2027-01-05T21:00:00.000Z");
    expect(slotToIso("2018-12-01T18:00")).toBe("2018-12-01T20:00:00.000Z");
    expect(() => slotToIso("2027-02-30T18:00")).toThrow();
  });
});
describe("Repositório demonstrativo", () => {
  it("valida, salva e recupera empresas e conteúdo", () => {
    const map = new Map<string, string>();
    const repository = createLocalRepository({
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => {
        map.set(key, value);
      },
    });
    const company = {
      ...blankCompany,
      name: "Empresa demo",
      segment: "Comércio",
    };
    const db = saveCompany(repository.read(), company);
    repository.write(saveContent(db, "nutri", draft()));
    expect(repository.read().companies.at(-1)?.name).toBe(company.name);
    expect(repository.read().contents.at(-1)?.tenant_id).toBe("nutri");
    map.set(storageKey, "inválido");
    expect(() => repository.read()).toThrow();
  });
  it("rejeita empresa sem nome e escrita em outro tenant", () => {
    expect(() => saveCompany(initial, blankCompany)).toThrow();
    expect(() => saveContent(initial, "mercado", draft())).toThrow();
  });
});
