import { expect, test } from "@playwright/test";

test("guest detail redirects to login", async ({ page }) => {
  await page.goto("/robbin/datasets/raabin-wbc/");
  await expect(page).toHaveURL(/\/robbin\/login/);
});

test("demo login opens the home page", async ({ page }) => {
  await page.goto("/robbin/login/");
  await page.getByLabel("Username").fill("daneshvar");
  await page.getByLabel("Password").fill("demo-researcher");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/robbin\/?$/);
});

test("about page in Persian", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("raabin.lang", "fa"));
  await page.goto("/robbin/about/");
  await expect(page.locator("h1")).toContainText("درباره");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});
