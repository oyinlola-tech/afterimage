import { expect, test } from "@playwright/test";

test("landing page presents the deletion lifecycle", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /deletion isn’t done/i })).toBeVisible();
  await page.getByRole("button", { name: "Solution", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /lineage, tombstones and checks/i }),
  ).toBeVisible();
});

test("mobile navigation opens product pages", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open main menu" }).click();
  const menu = page.getByRole("navigation", { name: "Mobile navigation" });
  await menu.getByRole("button", { name: /Product/ }).click();
  await menu.getByRole("link", { name: "CLI" }).click();
  await expect(page).toHaveURL(/\/product\/cli$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("documentation pages render inside the site", async ({ page }) => {
  await page.goto("/docs/quickstart");
  await expect(page.getByRole("heading", { level: 1, name: "Quickstart" })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "CLI reference" }).first().click();
  await expect(page).toHaveURL(/\/docs\/cli$/);
});

test("unknown routes and status pages use the error scene", async ({ page }) => {
  const response = await page.goto("/missing-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Take me home." })).toBeVisible();
  await page.goto("/error/429");
  await expect(page.getByText("429 · Rate limited")).toBeVisible();
});

test("redirects only allow repository links", async ({ page }) => {
  await page.goto("/redirect?to=https%3A%2F%2Fexample.com");
  await expect(page.getByText("400 · Bad request")).toBeVisible();
});
