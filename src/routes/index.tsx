import { createFileRoute } from "@tanstack/react-router";

import { Link } from "../components/ui";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main>
      <h1>meal-picker</h1>
      <p>TanStack Start is up and running.</p>
      <Link to="/admin">Administration</Link>
    </main>
  );
}
