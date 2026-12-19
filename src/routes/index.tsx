import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main>
      <h1>meal-picker</h1>
      <p>TanStack Start is up and running.</p>
    </main>
  );
}
