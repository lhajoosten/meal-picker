import { createHash } from "node:crypto";
import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import postgres from "postgres";
import type * as AuthFunctionsModule from "../../src/features/auth/auth.functions";
import { authenticationSchema, registrationSchema } from "../../src/features/auth/auth.schema";

const setupSecret = process.env.AUTH_SETUP_SECRET ?? "";
const testDatabase = process.env.DATABASE_URL ?? "";
const functionsPath = "/src/features/auth/auth.functions.ts";
const sessionName = "meal_picker_session";
const ceremonyName = "meal_picker_ceremony";
type AuthFunctions = typeof AuthFunctionsModule;

async function virtualAuthenticator(context: BrowserContext, page: Page) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
}

async function getCookie(context: BrowserContext, name: string) {
  const cookie = (await context.cookies()).find((item) => item.name === name);
  if (!cookie) {
    throw new Error(`Expected cookie ${name}`);
  }
  return cookie;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

async function adminAccess(page: Page) {
  return page.evaluate(async (path) => {
    const auth: AuthFunctions = await import(path);
    try {
      return { principal: await auth.getAdminPrincipal() };
    } catch (error) {
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }, functionsPath);
}

async function prepareCompetingSetup(page: Page) {
  const request = page.waitForRequest(
    (candidate) =>
      candidate.method() === "POST" && candidate.headers()["x-tsr-serverfn"] === "true",
  );
  const registration = await page.evaluate(
    async ({ path, secret }) => {
      const auth: AuthFunctions = await import(path);
      const options = await auth.startOwnerSetup({ data: { name: "Other owner", secret } });
      const credential = await navigator.credentials.create({
        publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options),
      });
      if (!(credential instanceof PublicKeyCredential)) {
        throw new Error("Expected a passkey registration");
      }
      return credential.toJSON();
    },
    { path: functionsPath, secret: setupSecret },
  );
  const original = await request;
  const crossSite = await page.request.post(original.url(), {
    headers: {
      "content-type": original.headers()["content-type"] ?? "application/json",
      "x-tsr-serverfn": "true",
      origin: "https://untrusted.example",
      "sec-fetch-site": "cross-site",
    },
    data: original.postData() ?? undefined,
  });
  expect(crossSite.status()).toBe(403);
  return registrationSchema.parse(registration);
}

async function prepareAssertion(page: Page) {
  const response = await page.evaluate(async (path) => {
    const auth: AuthFunctions = await import(path);
    const options = await auth.startSignIn();
    const credential = await navigator.credentials.get({
      publicKey: PublicKeyCredential.parseRequestOptionsFromJSON(options),
    });
    if (!(credential instanceof PublicKeyCredential)) {
      throw new Error("Expected a passkey assertion");
    }
    return credential.toJSON();
  }, functionsPath);
  return authenticationSchema.parse(response);
}

async function finishAssertion(page: Page, proof: ReturnType<typeof authenticationSchema.parse>) {
  return page.evaluate(
    async ({ path, assertion }) => {
      const auth: AuthFunctions = await import(path);
      try {
        await auth.completeSignIn({ data: assertion });
        return "authenticated";
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
    },
    { path: functionsPath, assertion: proof },
  );
}

async function validateFirstRun(page: Page, sql: ReturnType<typeof postgres>) {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/setup$/);
  await expect(page.getByRole("heading", { name: "Set up your kitchen" })).toBeVisible();
  expect(await adminAccess(page)).toEqual({ error: "Sign in is required." });
  await page.getByLabel("Your name").fill("Sophie");
  await page.getByLabel("Setup secret").fill("incorrect secret");
  await page.getByRole("button", { name: "Create owner passkey" }).click();
  await expect(page.getByRole("alert")).toContainText("Owner setup could not be completed");
  expect(await sql`select id from auth_accounts`).toHaveLength(0);
}

async function registerOwner(
  page: Page,
  context: BrowserContext,
  competitor: BrowserContext,
  sql: ReturnType<typeof postgres>,
) {
  const otherPage = await competitor.newPage();
  await virtualAuthenticator(competitor, otherPage);
  await otherPage.goto("http://localhost:3100/setup");
  const competingProof = await prepareCompetingSetup(otherPage);

  return test.step("register the owner and reject a second pending enrollment", async () => {
    await page.getByLabel("Setup secret").fill(setupSecret);
    await page.getByRole("button", { name: "Create owner passkey" }).click();
    await expect(page.getByRole("heading", { name: "Welcome, Sophie" })).toBeVisible();
    const cookie = await getCookie(context, sessionName);
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax", path: "/", secure: false });
    expect(await page.evaluate(() => document.cookie)).not.toContain(cookie.value);
    const competingResult = await otherPage.evaluate(
      async ({ path, proof }) => {
        const auth: AuthFunctions = await import(path);
        try {
          await auth.completeOwnerSetup({ data: proof });
          return "registered";
        } catch (error) {
          return error instanceof Error ? error.message : String(error);
        }
      },
      { path: functionsPath, proof: competingProof },
    );
    expect(competingResult).toBe("Owner setup has already been completed.");
    expect((await competitor.cookies()).some((item) => item.name === sessionName)).toBe(false);
    expect(await sql`select id from auth_passkeys`).toHaveLength(1);
    expect(await sql`select id from auth_installations`).toHaveLength(1);
    expect(await sql`select digest from auth_ceremonies`).toHaveLength(0);
    return cookie;
  });
}

async function verifyLogout(
  page: Page,
  context: BrowserContext,
  sql: ReturnType<typeof postgres>,
  session: Awaited<ReturnType<typeof getCookie>>,
) {
  await test.step("session persistence and logout revocation", async () => {
    const adminResponse = await page.reload();
    expect(adminResponse?.headers()["cache-control"]).toContain("no-store");
    await expect(page.getByRole("heading", { name: "Welcome, Sophie" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    expect(await sql`select digest from auth_sessions`).toHaveLength(0);
    await context.addCookies([session]);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/sign-in$/);
    expect(await adminAccess(page)).toEqual({ error: "Sign in is required." });
    await page.goto("/setup");
    await expect(page).toHaveURL(/\/sign-in$/);
  });
}

async function verifyChallenges(
  page: Page,
  context: BrowserContext,
  sql: ReturnType<typeof postgres>,
) {
  await test.step("reject an invalid assertion and consume its challenge", async () => {
    const proof = await prepareAssertion(page);
    const cookie = await getCookie(context, ceremonyName);
    const tampered = {
      ...proof,
      response: {
        ...proof.response,
        signature: Buffer.from("invalid signature").toString("base64url"),
      },
    };
    expect(await finishAssertion(page, tampered)).toBe("Authentication failed. Please try again.");
    expect(await sql`select digest from auth_ceremonies`).toHaveLength(0);
    await context.addCookies([cookie]);
    expect(await finishAssertion(page, proof)).toBe("Authentication failed. Please try again.");
    expect(await sql`select digest from auth_sessions`).toHaveLength(0);
  });

  await test.step("reject an expired challenge", async () => {
    const proof = await prepareAssertion(page);
    await sql`update auth_ceremonies set "expiresAt" = now() - interval '1 second'`;
    expect(await finishAssertion(page, proof)).toBe("Authentication failed. Please try again.");
    expect(await sql`select digest from auth_sessions`).toHaveLength(0);
  });
}

async function verifyAuthorization(
  page: Page,
  sql: ReturnType<typeof postgres>,
  accountId: string,
) {
  await test.step("enforce roles and expiry on both routes and direct server functions", async () => {
    await sql`update auth_accounts set role = 'user' where id = ${accountId}`;
    expect(await adminAccess(page)).toEqual({ error: "Administrator access is required." });
    await page.goto("/admin");
    await expect(page).toHaveURL("/");
    await sql`update auth_accounts set role = 'admin', active = false where id = ${accountId}`;
    expect(await adminAccess(page)).toEqual({ error: "Sign in is required." });
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/sign-in$/);
    await sql`update auth_accounts set active = true where id = ${accountId}`;
    await sql`update auth_sessions set "expiresAt" = now() - interval '1 second'`;
    expect(await adminAccess(page)).toEqual({ error: "Sign in is required." });
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/sign-in$/);
  });
}

test("owner setup, passkey authentication and server-side authorization", async ({
  page,
  context,
  browser,
}) => {
  const sql = postgres(testDatabase);
  const competitor = await browser.newContext();
  try {
    await virtualAuthenticator(context, page);
    await test.step("first-run access and secret validation", () => validateFirstRun(page, sql));

    const session = await registerOwner(page, context, competitor, sql);

    const [account] = await sql<
      { id: string; name: string; role: string }[]
    >`select id, name, role from auth_accounts`;
    expect(account).toMatchObject({ name: "Sophie", role: "admin" });
    if (!account) {
      throw new Error("Expected the owner account");
    }
    expect(await sql`select digest, "accountId" from auth_sessions`).toEqual([
      { digest: digest(session.value), accountId: account.id },
    ]);
    expect(await adminAccess(page)).toEqual({ principal: account });

    await verifyLogout(page, context, sql, session);

    await verifyChallenges(page, context, sql);

    await test.step("sign in again with a fresh session", async () => {
      await page.getByRole("button", { name: "Sign in with passkey" }).click();
      await expect(page.getByRole("heading", { name: "Welcome, Sophie" })).toBeVisible();
      const renewed = await getCookie(context, sessionName);
      expect(renewed.value).not.toBe(session.value);
      expect(await sql`select digest from auth_sessions`).toEqual([
        { digest: digest(renewed.value) },
      ]);
      expect(await sql`select digest from auth_ceremonies`).toHaveLength(0);
    });

    await verifyAuthorization(page, sql, account.id);
  } finally {
    await competitor.close();
    await sql.end();
  }
});
