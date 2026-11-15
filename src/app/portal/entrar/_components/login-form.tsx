"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { loginResidentAction } from "../_actions/login-resident";
import { emailSchema } from "@/lib/validations/common";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

const formSchema = z.object({
  email: emailSchema,
});

type FormValues = z.infer<typeof formSchema>;

type ResidentLoginFormProps = {
  initialError?: string;
};

export function ResidentLoginForm({ initialError }: ResidentLoginFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState(initialError ?? "");
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: FormValues) {
    setFormError("");
    startTransition(async () => {
      const result = await loginResidentAction(values);
      if (result.success) {
        router.push("/portal");
        router.refresh();
        return;
      }
      if (result.errors) {
        Object.entries(result.errors).forEach(([key, messages]) => {
          form.setError(key as keyof FormValues, { message: messages?.[0] });
        });
      }
      if (result.message) setFormError(result.message);
    });
  }

  return (
    <Card className="w-full max-w-md rounded-lg border-border shadow-elevation-1">
      <CardHeader>
        <CardTitle>Portal do morador</CardTitle>
        <CardDescription>
          Informe o e-mail cadastrado pela administração. Não é necessária
          senha.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field data-invalid={Boolean(form.formState.errors.email)}>
              <FieldLabel htmlFor="email">E-mail</FieldLabel>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...form.register("email")}
              />
              <FieldError>{form.formState.errors.email?.message}</FieldError>
            </Field>
            {formError ? (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
            <Button type="submit" className="w-full" disabled={pending}>
              {pending ? "Entrando..." : "Entrar"}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
