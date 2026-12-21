import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "@tanstack/react-router";
import { useCallback, useState, type FormEvent } from "react";
import { Button, Form, TextInput, KeyIcon } from "../../../components/ui";
import { completeOwnerSetup, startOwnerSetup } from "../auth.functions";
import { registrationSchema, setupSchema } from "../auth.schema";
import { AuthLayout } from "./AuthLayout";
import { useHydrated } from "./useHydrated";

export function OwnerSetup({ status }: { status: "available" | "locked" }) {
  return (
    <AuthLayout
      title="Set up your kitchen"
      description="Create the owner account and secure access to Meal Picker with a passkey."
    >
      {status === "locked" ? (
        <p className="rounded-control border border-divider bg-surface-muted p-4 text-sm">
          Owner setup is locked. Ask the operator to configure a setup secret.
        </p>
      ) : (
        <OwnerSetupForm />
      )}
    </AuthLayout>
  );
}

function OwnerSetupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const ready = useHydrated();

  const setup = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      setPending(true);
      setError("");
      try {
        await registerOwnerPasskey(form);
        await router.navigate({ to: "/admin" });
      } catch {
        setError(
          "Owner setup could not be completed. Check your setup secret and try again with your passkey device.",
        );
      } finally {
        setPending(false);
      }
    },
    [router],
  );

  return (
    <Form className="space-y-5" method="post" onSubmit={setup}>
      <TextInput
        label="Your name"
        name="name"
        autoComplete="name"
        maxLength={100}
        isRequired
        isDisabled={!ready || pending}
      />
      <TextInput
        label="Setup secret"
        name="secret"
        type="password"
        autoComplete="off"
        isRequired
        isDisabled={!ready || pending}
        maxLength={1024}
        description="Use the secret provided by the installation operator."
      />
      {error && (
        <p role="alert" className="text-danger text-sm">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" fullWidth isDisabled={!ready} isPending={pending}>
        <KeyIcon /> Create owner passkey
      </Button>
    </Form>
  );
}

async function registerOwnerPasskey(form: HTMLFormElement) {
  const fields = new FormData(form);
  const data = setupSchema.parse({ name: fields.get("name"), secret: fields.get("secret") });
  const optionsJSON = await startOwnerSetup({ data });
  const response = await startRegistration({ optionsJSON });
  await completeOwnerSetup({ data: registrationSchema.parse(response) });
  form.reset();
}
