import { expect, test } from "@playwright/test";

test.use({ locale: "en-US" });

test("updates and retains the selected locale", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Reading list" })).toBeVisible();
  await page.getByRole("combobox", { name: "Language" }).selectOption("pt-BR");
  await expect(page.getByRole("heading", { name: "Lista de leitura" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Lista de leitura" })).toBeVisible();
  await page.getByRole("combobox", { name: "Idioma" }).selectOption("es");
  await expect(page.getByRole("heading", { name: "Lista de lectura" })).toBeVisible();
  await expect(page.getByText("¡Hola, Sam!")).toBeVisible();
});
