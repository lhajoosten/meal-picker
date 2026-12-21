import { createFileRoute } from "@tanstack/react-router";
import { AdminHome, getAdminPrincipal, requireAdminRoute } from "../features/auth";

export const Route = createFileRoute("/admin")({
  beforeLoad: requireAdminRoute,
  loader: () => getAdminPrincipal(),
  headers: () => ({ "Cache-Control": "no-store" }),
  component: Admin,
});

function Admin() {
  return <AdminHome name={Route.useLoaderData().name} />;
}
