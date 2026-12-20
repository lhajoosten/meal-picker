import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("http://localhost:3001/e2e/fixtures/ui.html");
});

test("form labels, descriptions, validation and keyboard focus are accessible", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "Meal name" });
  await expect(input).toHaveAccessibleDescription("Enter a meal name.");
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS("outline-style", "solid");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/A meal name is required/);
  await input.fill("Soup");
  await input.press("Tab");
  await expect(input).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Save" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});

test("dialog traps focus and restores it on Escape", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Meal details" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close" });
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("menu supports keyboard navigation and selection", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Actions" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: "Edit" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("menuitem", { name: "Archive" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(page.getByText("archive", { exact: true })).toBeVisible();
  await expect(trigger).toBeFocused();
});

test("table exposes headers and supports keyboard row selection", async ({ page }) => {
  const table = page.getByRole("grid", { name: "Meals" });
  await expect(table.getByRole("columnheader", { name: "Name" })).toBeVisible();
  const soup = table.getByRole("rowheader", { name: "Soup" });
  const salad = table.getByRole("row", { name: "Salad" });
  await soup.click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(salad).toHaveAttribute("aria-selected", "true");
});
