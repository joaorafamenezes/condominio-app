"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createOccurrenceAction } from "../_actions/create-occurrence";
import { OCCURRENCE_CATEGORIES } from "@/lib/constants/categories";
import { PageShell } from "@/components/page-shell";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";

const categoryValues = OCCURRENCE_CATEGORIES.map((c) => c.value) as [
  string,
  ...string[],
];

const formSchema = z.object({
  title: z.string().trim().min(1, "Informe o título.").max(120),
  description: z.string().trim().min(1, "Informe a descrição.").max(2000),
  category: z.enum(categoryValues, { message: "Selecione uma categoria." }),
  location: z.string().trim().min(1, "Informe o local.").max(120),
});

type FormValues = z.infer<typeof formSchema>;

export function NewOccurrenceContent() {
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: undefined,
      location: "",
    },
  });

  function onSubmit(values: FormValues) {
    setFormError("");
    setPhotoError("");
    startTransition(async () => {
      const formData = new FormData();
      formData.set("title", values.title);
      formData.set("description", values.description);
      formData.set("category", values.category);
      formData.set("location", values.location);
      if (photoFile) {
        formData.set("photo", photoFile);
      }

      const result = await createOccurrenceAction(formData);
      if (!result.success) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            if (key === "photo") {
              setPhotoError(messages?.[0] ?? "");
              return;
            }
            form.setError(key as keyof FormValues, { message: messages?.[0] });
          });
        }
        if (result.message) setFormError(result.message);
      }
    });
  }

  return (
    <PageShell>
      <p className="text-sm text-muted-foreground">
        Condomínio / Portal do Morador
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">
        Nova Ocorrência
      </h1>
      <p className="mt-1 text-muted-foreground">
        Descreva o problema. Depois de registrada, a ocorrência não pode ser
        editada.
      </p>

      <Card className="mt-6 max-w-2xl rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Registro</CardTitle>
          <CardDescription>
            Título, descrição, categoria, local e uma foto opcional.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field data-invalid={Boolean(form.formState.errors.title)}>
                <FieldLabel htmlFor="title">Título</FieldLabel>
                <Input id="title" {...form.register("title")} />
                <FieldError>{form.formState.errors.title?.message}</FieldError>
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.description)}>
                <FieldLabel htmlFor="description">Descrição</FieldLabel>
                <Textarea
                  id="description"
                  rows={5}
                  {...form.register("description")}
                />
                <FieldError>
                  {form.formState.errors.description?.message}
                </FieldError>
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.category)}>
                <FieldLabel>Categoria</FieldLabel>
                <Select
                  value={form.watch("category")}
                  onValueChange={(value) =>
                    form.setValue("category", value as FormValues["category"], {
                      shouldValidate: true,
                    })
                  }
                >
                  <SelectTrigger
                    aria-invalid={Boolean(form.formState.errors.category)}
                  >
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {OCCURRENCE_CATEGORIES.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldError>
                  {form.formState.errors.category?.message}
                </FieldError>
              </Field>

              <Field data-invalid={Boolean(form.formState.errors.location)}>
                <FieldLabel htmlFor="location">Local</FieldLabel>
                <Input id="location" {...form.register("location")} />
                <FieldError>
                  {form.formState.errors.location?.message}
                </FieldError>
              </Field>

              <Field data-invalid={Boolean(photoError)}>
                <FieldLabel htmlFor="photo">Foto (opcional)</FieldLabel>
                <Input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    setPhotoFile(file);
                    setPhotoError("");
                  }}
                />
                <FieldError>{photoError}</FieldError>
              </Field>

              {formError ? (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={pending}>
                  {pending ? "Registrando..." : "Registrar ocorrência"}
                </Button>
                <Button asChild type="button" variant="outline">
                  <Link href="/portal">Voltar à lista</Link>
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </PageShell>
  );
}
