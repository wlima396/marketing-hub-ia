import { expect, test } from "@playwright/test";
import { storageKey } from "../src/data";

const viewports = [
  [1920, 1080],
  [1366, 768],
  [1280, 720],
  [768, 1024],
  [390, 844],
  [360, 800],
  // Viewports CSS equivalentes a 125%, 150% e 200% sobre 1366 × 768.
  [1092, 614],
  [910, 512],
  [683, 384],
];

for (const [width, height] of viewports) {
  test(`dashboard e navegação em ${width} × ${height}`, async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "desktop",
      "Matriz de viewports executada no projeto desktop.",
    );
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const banner = page.locator(".overview-banner");
    const header = page.getByRole("banner");
    await expect(banner).toBeVisible();
    const initial = (await banner.boundingBox())!;
    expect(initial.y).toBeGreaterThanOrEqual(
      (await header.boundingBox())!.height,
    );
    const layoutFits = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
    expect(await layoutFits()).toBe(true);

    await page.evaluate((y) => window.scrollTo(0, y), initial.y + 6);
    await expect
      .poll(
        async () =>
          (await header.boundingBox())!.y +
            (await header.boundingBox())!.height <
          (await banner.boundingBox())!.y,
      )
      .toBe(true);

    if (width <= 700)
      await page.getByRole("button", { name: "Abrir menu" }).click();
    const nav = page.getByRole("navigation", { name: "Menu principal" });
    await nav.getByRole("link", { name: "Configurações" }).click();
    await expect(
      page.getByRole("heading", { name: "Configurações", level: 1 }),
    ).toBeVisible();
    await expect(page.getByText("Etapa futura")).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
}

test("abre os 13 módulos diretamente sem erros de console", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const routes = [
    ["/", "Visão geral"],
    ["/empresas", "Empresas"],
    ["/estrategia", "Estratégia de marketing"],
    ["/estudio", "Estúdio criativo"],
    ["/calendario", "Calendário editorial"],
    ["/aprovacoes", "Aprovações"],
    ["/publicacoes", "Publicações"],
    ["/analytics", "Analytics"],
    ["/leads", "Clientes e leads"],
    ["/redes-sociais", "Redes sociais"],
    ["/automacoes", "Automações"],
    ["/relatorios", "Relatórios"],
    ["/configuracoes", "Configurações"],
  ];
  for (const [path, name] of routes) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name, level: 1, exact: true }),
    ).toBeVisible();
    await expect(page.getByText("MODO DEMONSTRAÇÃO")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      name,
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("pede motivo para rejeitar e mantém o estado vazio após a decisão", async ({
  page,
}) => {
  await page.goto("/estudio/novo");
  await page
    .getByLabel("Título", { exact: true })
    .fill("Conteúdo fictício rejeitado");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await page.getByRole("button", { name: "Solicitar aprovação" }).click();
  await page.getByRole("button", { name: "Rejeitar" }).click();
  await expect(page.getByRole("alert")).toHaveText(/Informe o motivo/);
  await page
    .getByLabel("Observações da decisão")
    .fill("Fora da campanha de teste");
  await page.getByRole("button", { name: "Rejeitar" }).click();
  await expect(page.getByText("Cancelado", { exact: true })).toBeVisible();
  await expect(page.getByText("Fora da campanha de teste")).toBeVisible();
  await page.goto("/aprovacoes");
  await page.getByLabel("Empresa ativa").selectOption("mercado");
  await expect(
    page.getByText("Nenhum conteúdo nesta visualização."),
  ).toBeVisible();
});

test("permite salvar após fechar aviso de armazenamento inválido", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    if (!sessionStorage.getItem("armazenamento-injetado")) {
      localStorage.setItem(key, "{inválido");
      sessionStorage.setItem("armazenamento-injetado", "sim");
    }
  }, storageKey);
  await page.goto("/empresas/nova");
  const alert = page.getByRole("alert");
  await expect(alert).toHaveText(/Os dados salvos não puderam ser lidos/);
  await alert.getByRole("button").click();
  await page.getByLabel("Nome comercial").fill("Empresa fictícia recuperada");
  await page.getByLabel("Segmento").fill("Demonstração");
  await page.getByRole("button", { name: "Salvar empresa" }).click();
  const title = page.getByRole("heading", {
    name: "Empresa fictícia recuperada",
  });
  await expect(title).toBeVisible();
  await page.reload();
  await expect(title).toBeVisible();
});
