import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("http://localhost:3001/e2e/fixtures/ui.html");
});

test("form labels, descriptions, validation and keyboard focus are accessible", async ({
  page,
}) => {
  const input = page.getByRole("textbox", { name: "Meal name" });
  await expect(input).toHaveAccessibleDescription("Enter a meal name.");
  await input.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS("outline-style", "solid");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(input).toHaveAccessibleDescription(/A meal name is required/);
  await input.fill("Soup");
  await input.press("Tab");
  await expect(input).not.toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();
});

test("dialog traps focus and restores it on Escape", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open dialog" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Meal details" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("..")).toHaveCSS("max-width", "384px");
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
  const trigger = page.getByRole("button", { name: "Actions", exact: true });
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

test("single and multiple selects expose selected values and disabled options", async ({
  page,
}) => {
  const single = page.getByRole("button", { name: /Choose a meal/ });
  await single.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "Daily special" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await page.getByRole("option", { name: "Garden soup" }).click();
  await expect(page.getByRole("button", { name: /Garden soup/ })).toBeVisible();

  await page.getByRole("button", { name: /Choose meals/ }).click();
  const soup = page.getByRole("option", { name: "Garden soup" });
  const salad = page.getByRole("option", { name: "Harvest salad" });
  await soup.click();
  await expect(soup).toHaveAttribute("aria-selected", "true");
  await salad.click();
  await expect(salad).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: /Garden soup.*Harvest salad/ })).toBeVisible();
});

test("searchable selects filter options, handle empty results and support multiple values", async ({
  page,
}) => {
  const single = page.getByRole("combobox", { name: "Find a meal", exact: true });
  await single.fill("missing");
  await expect(page.getByText("No options found.")).toBeVisible();
  await single.fill("Herb");
  await expect(page.getByRole("option", { name: "Garden soup" })).toHaveCount(0);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(single).toHaveValue("Herb pasta");

  const multiple = page.getByRole("combobox", { name: "Find multiple meals" });
  await multiple.scrollIntoViewIfNeeded();
  await multiple.click();
  await multiple.fill("Garden");
  await page.getByRole("option", { name: "Garden soup" }).click();
  await multiple.fill("Harvest");
  await page.getByRole("option", { name: "Harvest salad" }).click();
  await expect(page.getByRole("option", { name: "Garden soup" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("option", { name: "Harvest salad" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await multiple.press("Escape");
  await expect(page.getByText("Garden soup and Harvest salad", { exact: true })).toBeVisible();
});

test("TanStack Form supplies validation errors and submits the typed field", async ({ page }) => {
  const notes = page.getByRole("textbox", { name: "Kitchen notes" });
  await notes.fill("x");
  await page.getByRole("button", { name: "Save notes" }).click();
  await expect(notes).toHaveAttribute("aria-invalid", "true");
  await expect(notes).toHaveAccessibleDescription("Enter at least three characters.");
  await notes.fill("Serve warm");
  await page.getByRole("button", { name: "Save notes" }).click();
  await expect(page.getByText("Notes saved: Serve warm")).toBeVisible();
});

test("tabs and typed breadcrumb links support navigation", async ({ page }) => {
  const today = page.getByRole("tab", { name: "Today" });
  await today.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "This week" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("tabpanel", { name: "This week" })).toHaveText(
    "Meals scheduled for the week.",
  );
  const current = page.getByRole("link", { name: "Components" });
  await expect(current).toHaveAttribute("aria-current", "page");
  await expect(current).toHaveAttribute("aria-disabled", "true");
  await expect(current).not.toHaveAttribute("href");
  const home = page.getByRole("link", { name: "Home" });
  await expect(home).toHaveAttribute("href", "/");
  await expect(home).not.toHaveAttribute("aria-current", "page");
  await expect(home).toHaveCSS("text-decoration-line", "underline");
  await expect(current).toHaveCSS("text-decoration-line", "none");
  await home.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Preview home" })).toBeVisible();
});

test("sortable table connects accessible column controls to TanStack Table", async ({ page }) => {
  const grid = page.getByRole("grid", { name: "Meals" });
  const servings = grid.getByRole("columnheader", { name: "Servings" });
  await servings.focus();
  await page.keyboard.press("Enter");
  await expect(servings).toHaveAttribute("aria-sort", "ascending");
  await expect(grid.getByRole("rowheader")).toHaveText(["Soup", "Pasta", "Salad"]);
  await page.keyboard.press("Enter");
  await expect(servings).toHaveAttribute("aria-sort", "descending");
  await expect(grid.getByRole("rowheader")).toHaveText(["Salad", "Pasta", "Soup"]);
});

test("component grids adapt to narrow layouts and icon-only buttons have names", async ({
  page,
}) => {
  const grid = page.getByTestId("component-grid");
  const readColumns = () =>
    grid.evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  expect(await readColumns()).toBe(2);
  await page.setViewportSize({ width: 375, height: 812 });
  expect(await readColumns()).toBe(1);
  const viewportFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
  );
  expect(viewportFits).toBe(true);
  const more = page.getByRole("button", { name: "More actions" });
  await expect(more).toBeVisible();
  const icon = more.locator("svg");
  await expect(icon).toHaveCSS("width", "24px");
  await expect(icon).toHaveCSS("height", "24px");
  await expect(icon).toHaveAttribute("stroke-width", "2");
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("button", { name: "Disabled", exact: true })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Saving", exact: true })).toHaveAttribute(
    "data-pending",
    "true",
  );
});

test("core appearance variants preserve keyboard and selection behavior", async ({ page }) => {
  const variants = page.getByTestId("core-variants");
  const compact = variants.getByRole("textbox", { name: "Compact name" });
  const large = variants.getByRole("textbox", { name: "Large name" });
  await expect(compact).toHaveCSS("height", "36px");
  await expect(compact).toHaveCSS("background-color", "rgb(238, 233, 220)");
  await expect(large).toHaveCSS("height", "52px");
  const button = variants.getByRole("button", { name: "Review menu" });
  await expect(button).toHaveCSS("height", "52px");
  await expect(button).toHaveCSS("background-color", "rgb(226, 232, 213)");
  const roundButton = variants.getByRole("button", { name: "Add portion" });
  expect(
    await roundButton.evaluate((element) =>
      Number.parseFloat(getComputedStyle(element).borderTopLeftRadius),
    ),
  ).toBeGreaterThanOrEqual(22);
});

test("selection field variants preserve selection behavior", async ({ page }) => {
  const variants = page.getByTestId("core-variants");
  const choice = variants.getByRole("button", { name: /Compact choice/ });
  await expect(choice).toHaveCSS("min-height", "36px");
  await choice.click();
  await page.getByRole("option", { name: "Soup" }).click();
  await expect(choice).toContainText("Soup");
  await expect(choice).toHaveCSS("height", "36px");
  const search = variants.getByRole("combobox", { name: "Large search" });
  await search.fill("Soup");
  await page.getByRole("option", { name: "Soup" }).click();
  await expect(search).toHaveValue("Soup");
});

test("compact striped tables and underline tabs preserve selection styling", async ({ page }) => {
  const variants = page.getByTestId("core-variants");
  const prep = variants.getByRole("tab", { name: "Prep" });
  const pack = variants.getByRole("tab", { name: "Pack" });
  await prep.focus();
  await page.keyboard.press("ArrowRight");
  await expect(pack).toHaveAttribute("aria-selected", "true");
  await expect(pack).toHaveCSS("border-bottom-color", "rgb(67, 88, 44)");
  const row = variants.getByRole("row", { name: "Pasta" });
  await expect(row).toHaveCSS("background-color", "rgb(247, 243, 232)");
  await expect(row.getByRole("rowheader")).toHaveCSS("padding-top", "8px");
  await row.click();
  await expect(row).toHaveAttribute("aria-selected", "true");
  await expect(row).toHaveCSS("background-color", "rgb(226, 232, 213)");
});
