import { expect, test } from "@playwright/test";

test("home page renders meal-picker heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "meal-picker" })).toBeVisible();
});
