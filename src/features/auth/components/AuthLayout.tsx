import type { ReactNode } from "react";
import { ChefHatIcon, Link } from "../../../components/ui";

export function AuthLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-12">
      <Link
        to="/"
        className="mb-8 inline-flex items-center gap-2 text-accent font-display text-2xl no-underline"
      >
        <ChefHatIcon className="size-7" /> Meal Picker
      </Link>
      <section className="w-full max-w-md rounded-panel border border-divider bg-surface p-7 sm:p-10 shadow-sm">
        <h1 className="font-display text-3xl tracking-tight mb-3">{title}</h1>
        <p className="text-ink-muted mb-8 leading-relaxed">{description}</p>
        {children}
      </section>
    </main>
  );
}
