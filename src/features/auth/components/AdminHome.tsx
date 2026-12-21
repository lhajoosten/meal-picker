import { useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Button, ChefHatIcon, Link, LogOutIcon, ShieldCheckIcon } from "../../../components/ui";
import { signOut } from "../auth.functions";
import { useHydrated } from "./useHydrated";

export function AdminHome({ name }: { name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const ready = useHydrated();
  const [error, setError] = useState("");

  const logout = useCallback(async () => {
    setPending(true);
    setError("");
    try {
      await signOut();
      await router.navigate({ to: "/sign-in" });
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setPending(false);
    }
  }, [router]);

  return (
    <main className="min-h-screen">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-divider bg-surface px-6 py-4 sm:px-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-2xl text-accent no-underline"
        >
          <ChefHatIcon className="size-7" /> Meal Picker
        </Link>
        <Button variant="secondary" isDisabled={!ready} isPending={pending} onPress={logout}>
          <LogOutIcon /> Sign out
        </Button>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-12">
        <p className="mb-2 flex items-center gap-2 text-accent text-sm font-medium">
          <ShieldCheckIcon /> Administration
        </p>
        <h1 className="font-display text-4xl mb-4">Welcome, {name}</h1>
        <p className="text-ink-muted">Your owner account is signed in securely.</p>
        {error && (
          <p role="alert" className="mt-4 text-danger">
            {error}
          </p>
        )}
      </div>
    </main>
  );
}
