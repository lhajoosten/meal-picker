import { createFileRoute } from "@tanstack/react-router";
import { loadSignIn, SignIn } from "../features/auth";

export const Route = createFileRoute("/sign-in")({
  loader: loadSignIn,
  headers: () => ({ "Cache-Control": "no-store" }),
  component: SignInRoute,
});

function SignInRoute() {
  return <SignIn status={Route.useLoaderData()} />;
}
