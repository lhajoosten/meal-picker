import { createFileRoute } from "@tanstack/react-router";
import { loadSetup, OwnerSetup } from "../features/auth";

export const Route = createFileRoute("/setup")({
  loader: loadSetup,
  headers: () => ({ "Cache-Control": "no-store" }),
  component: Setup,
});

function Setup() {
  return <OwnerSetup status={Route.useLoaderData()} />;
}
