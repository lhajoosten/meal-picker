import type { BrowserContext, Page } from "@playwright/test";

export async function virtualAuthenticator(context: BrowserContext, page: Page) {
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

export async function getCookie(context: BrowserContext, name: string) {
  const cookie = (await context.cookies()).find((item) => item.name === name);
  if (!cookie) {
    throw new Error(`Expected cookie ${name}`);
  }
  return cookie;
}
