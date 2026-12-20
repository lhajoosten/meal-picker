import { useCallback, useState } from "react";
import type { FormEvent } from "react";
import { useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button, Form, TextAreaField, TextInput } from "../../src/components/ui";

export function FormExample() {
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = useCallback((event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  }, []);
  return (
    <Form onSubmit={handleSubmit}>
      <TextInput
        name="name"
        label="Meal name"
        description="Enter a meal name."
        errorMessage="A meal name is required."
        placeholder="e.g. Garden soup"
        isRequired
      />
      <div className="flex items-center gap-3">
        <Button type="submit">Save</Button>
        {submitted && <output>Saved</output>}
      </div>
    </Form>
  );
}

const notesSchema = z.string().min(3, "Enter at least three characters.");
const validators = { onChange: notesSchema, onSubmit: notesSchema };

export function TanStackFormExample() {
  const [saved, setSaved] = useState("");
  const form = useForm({
    defaultValues: { notes: "" },
    onSubmit: ({ value }) => setSaved(value.notes),
  });
  const submit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void form.handleSubmit();
    },
    [form],
  );
  return (
    <Form validationBehavior="aria" onSubmit={submit}>
      <form.Field name="notes" validators={validators}>
        {(field) => (
          <TextAreaField
            label="Kitchen notes"
            name={field.name}
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
            isInvalid={field.state.meta.isTouched && !field.state.meta.isValid}
            errorMessage={field.state.meta.errors.map((error) => error?.message).join(" ")}
            placeholder="Preparation or serving notes"
            rows={2}
          />
        )}
      </form.Field>
      <div className="flex items-center gap-3">
        <Button type="submit" variant="secondary">
          Save notes
        </Button>
        {saved && <output>Notes saved: {saved}</output>}
      </div>
    </Form>
  );
}
