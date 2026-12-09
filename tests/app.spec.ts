import { expect, test, type Page } from "@playwright/test";
async function menu(page: Page, label: string) {
  const mobile = page.getByRole("button", { name: "Abrir menu" });
  if (await mobile.isVisible()) await mobile.click();
  await page
    .getByRole("navigation", { name: "Menu principal" })
    .getByRole("link", { name: label, exact: true })
    .click();
}
test("navegação, seleção, gráficos e responsividade", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Visão geral" }),
  ).toBeVisible();
  await expect(page.getByText("MODO DEMONSTRAÇÃO")).toBeVisible();
  await expect(page.getByText("2.486", { exact: true })).toBeVisible();
  await page.screenshot({
    path: info.outputPath("dashboard.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByLabel("Empresa ativa").selectOption("barbearia");
  await expect(page.getByText("1.765", { exact: true })).toBeVisible();
  await page.getByLabel("Período", { exact: true }).selectOption("7");
  await expect(page.getByText("1.730", { exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    )
    .toBe(true);
  await menu(page, "Analytics");
  await page.getByLabel("Indicador do gráfico").selectOption("6");
  await page.getByLabel("Categoria do gráfico").selectOption("Rede social");
  await expect(
    page.getByRole("heading", { name: "Ranking demonstrativo" }),
  ).toBeVisible();
  for (const label of [
    "Empresas",
    "Estratégia de marketing",
    "Estúdio criativo",
    "Calendário editorial",
    "Aprovações",
    "Publicações",
    "Clientes e leads",
    "Redes sociais",
    "Automações",
    "Relatórios",
    "Configurações",
  ]) {
    await menu(page, label);
    await expect(
      page.getByRole("heading", { level: 1, name: label, exact: true }),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test("cadastro, edição, busca e estratégia persistem", async ({ page }) => {
  await page.goto("/empresas");
  await page.getByRole("link", { name: "Nova empresa" }).click();
  await page.getByLabel("Nome comercial").fill("Loja teste");
  await page.getByLabel("Segmento").fill("Varejo");
  await page.getByRole("button", { name: "Salvar empresa" }).click();
  await expect(page.getByRole("heading", { name: "Loja teste" })).toBeVisible();
  await page.getByRole("link", { name: "Editar empresa" }).click();
  await page.getByLabel("Nome comercial").fill("Loja revisada");
  await page.getByRole("checkbox", { name: "Cadastro ativo" }).uncheck();
  await page.getByRole("button", { name: "Salvar empresa" }).click();
  await expect(page.getByText("Inativa", { exact: true })).toBeVisible();
  await menu(page, "Estratégia de marketing");
  await page.getByRole("button", { name: "Editar estratégia" }).click();
  await page.getByLabel("Persona", { exact: true }).fill("Persona fictícia");
  await page.getByRole("button", { name: "Salvar estratégia" }).click();
  await expect(page.getByText("Persona fictícia")).toBeVisible();
  await page.reload();
  await page
    .getByLabel("Empresa ativa")
    .selectOption({ label: "Loja revisada (inativa)" });
  await expect(page.getByText("Persona fictícia")).toBeVisible();
  await menu(page, "Empresas");
  await page.getByLabel("Buscar empresa").fill("Loja");
  await page.getByLabel("Segmento").selectOption("Varejo");
  await expect(
    page.getByRole("heading", { name: "Loja revisada" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Nutri Marcela" }),
  ).toHaveCount(0);
});
test("criação, revisão, agendamento, nova aprovação e calendário", async ({
  page,
}, info) => {
  await page.goto("/estudio");
  await page.getByRole("link", { name: "Novo conteúdo" }).click();
  await page
    .getByLabel("Título", { exact: true })
    .fill("Campanha fictícia E2E");
  await page
    .getByLabel("Legenda", { exact: true })
    .fill("Uma legenda de demonstração");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await page.reload();
  await expect(page.getByText("Uma legenda de demonstração")).toBeVisible();
  await page.getByRole("button", { name: "Solicitar aprovação" }).click();
  await page.getByLabel("Observações da decisão").fill("Revisar a legenda");
  await page.getByRole("button", { name: "Solicitar alterações" }).click();
  await expect(page.getByText("Revisar a legenda")).toBeVisible();
  await page.getByRole("link", { name: "Editar conteúdo" }).click();
  await page.getByLabel("Legenda", { exact: true }).fill("Legenda revisada");
  await page.getByRole("button", { name: "Salvar conteúdo" }).click();
  await page.getByRole("button", { name: "Solicitar aprovação" }).click();
  await page.getByRole("button", { name: "Aprovar", exact: true }).click();
  await menu(page, "Calendário editorial");
  await page.getByLabel("Visualização").selectOption("Semanal");
  await page.getByRole("button", { name: "Próxima semana" }).click();
  await expect(
    page.getByRole("heading", { name: "janeiro de 2027 · semana 2" }),
  ).toBeVisible();
  await page.getByLabel("Visualização").selectOption("Mensal");
  await page.getByRole("button", { name: "Próximo mês" }).click();
  await expect(
    page.getByRole("heading", { name: "fevereiro de 2027" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Mês anterior" }).click();
  await page
    .getByRole("button", { name: "12 de janeiro de 2027, 0 conteúdos" })
    .click();
  await page
    .getByLabel("Conteúdo aprovado")
    .selectOption({ label: "Campanha fictícia E2E" });
  await page.getByRole("button", { name: "Abrir agendamento" }).click();
  await expect(page.getByLabel("Data e hora · São Paulo")).toHaveValue(
    "2027-01-12T18:00",
  );
  await page.getByRole("button", { name: "Agendar", exact: true }).click();
  await expect(page.getByText("Agendado", { exact: true })).toBeVisible();
  const slot = page.getByLabel("Data e hora · São Paulo");
  await slot.fill("2027-01-12T19:15");
  await page.getByRole("button", { name: "Agendar", exact: true }).click();
  await expect(page.getByText(/Agendado para .*19:15.*São Paulo/)).toBeVisible();
  await page.reload();
  await expect(slot).toHaveValue("2027-01-12T19:15");
  await menu(page, "Calendário editorial");
  await page.getByLabel("Rede social").selectOption("Instagram");
  await page.getByLabel("Formato").selectOption("Carrossel");
  await page
    .getByRole("button", { name: "12 de janeiro de 2027, 1 conteúdos" })
    .click();
  await page.screenshot({
    path: info.outputPath("calendario.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("link", { name: /Campanha fictícia E2E/ }).click();
  await page.getByRole("link", { name: "Editar conteúdo" }).click();
  await page
    .getByLabel("Título", { exact: true })
    .fill("Campanha fictícia E2E revisada");
  await page.getByRole("button", { name: "Salvar conteúdo" }).click();
  await expect(
    page.getByRole("button", { name: "Agendar", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Solicitar aprovação" }).click();
  await page.getByRole("button", { name: "Aprovar", exact: true }).click();
  await expect(page.getByText(/Versão 3 aprovada/)).toBeVisible();
  await page.getByLabel("Empresa ativa").selectOption("mercado");
  await expect(
    page.getByText("Conteúdo indisponível para esta empresa."),
  ).toBeVisible();
});
