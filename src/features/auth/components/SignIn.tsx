import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { Button, KeyIcon, Link } from "../../../components/ui";
import { completeSignIn, startSignIn } from "../auth.functions";
import { authenticationSchema } from "../auth.schema";
import { AuthLayout } from "./AuthLayout";
import { useHydrated } from "./useHydrated";

export function SignIn({ status }: { status: "initialized" | "locked" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const ready = useHydrated();

  const signIn = useCallback(async () => {
    setPending(true);
    setError("");
    try {
      const optionsJSON = await startSignIn();
      const response = await startAuthentication({ optionsJSON });
      await completeSignIn({ data: authenticationSchema.parse(response) });
      await router.navigate({ to: "/admin" });
    } catch {
      setError("Sign-in could not be completed. Try again with your registered passkey.");
    } finally {
      setPending(false);
    }
  }, [router]);

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to your kitchen using your device's passkey."
    >
      {status === "initialized" ? (
        <div className="space-y-5">
          {error && (
            <p role="alert" className="text-danger text-sm">
              {error}
            </p>
          )}
          <Button size="lg" fullWidth isDisabled={!ready} isPending={pending} onPress={signIn}>
            <KeyIcon /> Sign in with passkey
          </Button>
          <p className="text-sm text-ink-muted text-center">
            Use your fingerprint, face recognition, device PIN or security key.
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">
          The owner account has not been configured. <Link to="/setup">View setup</Link>.
        </p>
      )}
    </AuthLayout>
  );
}
