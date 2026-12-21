import { expect, test } from "@playwright/test";
import { getCookie, virtualAuthenticator } from "./fixtures";

// Exercise the actual production bundle, including lazy loading of the WebAuthn verifier.
test("owner authentication runs on the production server", async ({ page, context }) => {
  await virtualAuthenticator(context, page);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Set up your kitchen" })).toBeVisible();
  await page.getByLabel("Your name").fill("Sophie");
  await page.getByLabel("Setup secret").fill(process.env.AUTH_SETUP_SECRET ?? "");
  await page.getByRole("button", { name: "Create owner passkey" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, Sophie" })).toBeVisible();
  const session = await getCookie(context, "meal_picker_session");
  expect(session).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
  await page.getByRole("button", { name: "Sign in with passkey" }).click();
  await expect(page.getByRole("heading", { name: "Welcome, Sophie" })).toBeVisible();
  const refreshed = await getCookie(context, "meal_picker_session");
  expect(refreshed.value).not.toBe(session.value);
  expect(refreshed.secure).toBe(true);
});
