"use client";

import { useMemo, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Resident } from "@/lib/types/database";
import {
  createResidentAction,
  setResidentActiveAction,
  updateResidentAction,
} from "../_actions/resident-actions";
import {
  emailSchema,
  fullNameSchema,
  phoneSchema,
  unitSchema,
} from "@/lib/validations/common";
import { PageShell } from "@/components/page-shell";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

const formSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  unit: unitSchema,
  phone: phoneSchema,
});

type FormValues = z.infer<typeof formSchema>;

type ResidentsContentProps = {
  residents: Resident[];
};

export function ResidentsContent({ residents }: ResidentsContentProps) {
  const [pending, startTransition] = useTransition();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Resident | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<Resident | null>(null);
  const [formError, setFormError] = useState("");

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      unit: "",
      phone: "",
    },
  });

  const empty = residents.length === 0;

  const confirmAction = useMemo(() => {
    if (!confirmTarget) return null;
    return confirmTarget.is_active ? "desativar" : "reativar";
  }, [confirmTarget]);

  function openCreate() {
    setEditing(null);
    setFormError("");
    form.reset({ fullName: "", email: "", unit: "", phone: "" });
    setFormOpen(true);
  }

  function openEdit(resident: Resident) {
    setEditing(resident);
    setFormError("");
    form.reset({
      fullName: resident.full_name,
      email: resident.email,
      unit: resident.unit,
      phone: resident.phone,
    });
    setFormOpen(true);
  }

  function onSubmit(values: FormValues) {
    setFormError("");
    startTransition(async () => {
      const result = editing
        ? await updateResidentAction(editing.id, values)
        : await createResidentAction(values);

      if (!result.success) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            form.setError(key as keyof FormValues, { message: messages?.[0] });
          });
        }
        if (result.message) {
          setFormError(result.message);
        }
        return;
      }

      toast.success(result.message);
      setFormOpen(false);
    });
  }

  function confirmToggle() {
    if (!confirmTarget) return;
    const nextActive = !confirmTarget.is_active;
    startTransition(async () => {
      const result = await setResidentActiveAction(
        confirmTarget.id,
        nextActive
      );
      if (!result.success) {
        toast.error(result.message ?? "Não foi possível alterar.");
        return;
      }
      toast.success(result.message);
      setConfirmTarget(null);
    });
  }

  return (
    <PageShell>
      <p className="text-sm text-muted-foreground">Condomínio / Dashboard</p>
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Moradores</h1>
          <p className="mt-1 text-muted-foreground">
            Cadastre quem pode entrar no portal e abrir ocorrências.
          </p>
        </div>
        <Button onClick={openCreate}>Cadastrar morador</Button>
      </div>

      <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Lista de moradores</CardTitle>
          <CardDescription>Ordenada pelo nome completo.</CardDescription>
        </CardHeader>
        <CardContent>
          {empty ? (
            <p className="text-sm text-muted-foreground">
              Nenhum morador cadastrado.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2 pr-3 font-semibold">Nome</th>
                    <th className="py-2 pr-3 font-semibold">E-mail</th>
                    <th className="py-2 pr-3 font-semibold">Torre/apto</th>
                    <th className="py-2 pr-3 font-semibold">Telefone</th>
                    <th className="py-2 pr-3 font-semibold">Situação</th>
                    <th className="py-2 font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {residents.map((resident) => (
                    <tr key={resident.id} className="border-b border-border/70">
                      <td className="py-3 pr-3 font-medium">
                        {resident.full_name}
                      </td>
                      <td className="py-3 pr-3">{resident.email}</td>
                      <td className="py-3 pr-3">{resident.unit}</td>
                      <td className="py-3 pr-3">{resident.phone}</td>
                      <td className="py-3 pr-3">
                        <Badge
                          variant={resident.is_active ? "default" : "secondary"}
                        >
                          {resident.is_active ? "Ativo" : "Desativado"}
                        </Badge>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(resident)}
                          >
                            Editar
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              resident.is_active ? "destructive" : "outline"
                            }
                            onClick={() => setConfirmTarget(resident)}
                          >
                            {resident.is_active ? "Desativar" : "Reativar"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="rounded-xl shadow-elevation-3 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Editar morador" : "Cadastrar morador"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Field data-invalid={Boolean(form.formState.errors.fullName)}>
                <FieldLabel htmlFor="fullName">Nome completo</FieldLabel>
                <Input id="fullName" {...form.register("fullName")} />
                <FieldError>
                  {form.formState.errors.fullName?.message}
                </FieldError>
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.email)}>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input id="email" type="email" {...form.register("email")} />
                <FieldError>{form.formState.errors.email?.message}</FieldError>
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.unit)}>
                <FieldLabel htmlFor="unit">Torre/apartamento</FieldLabel>
                <Input id="unit" {...form.register("unit")} />
                <FieldError>{form.formState.errors.unit?.message}</FieldError>
              </Field>
              <Field data-invalid={Boolean(form.formState.errors.phone)}>
                <FieldLabel htmlFor="phone">Telefone</FieldLabel>
                <Input id="phone" {...form.register("phone")} />
                <FieldError>{form.formState.errors.phone?.message}</FieldError>
              </Field>
              {formError ? (
                <Alert variant="destructive">
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Salvar"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => !open && setConfirmTarget(null)}
        title={
          confirmAction === "desativar"
            ? "Desativar morador?"
            : "Reativar morador?"
        }
        description={
          confirmAction === "desativar"
            ? "O morador deixa de entrar no portal. O histórico permanece."
            : "O morador volta a poder entrar no portal imediatamente."
        }
        confirmLabel={confirmAction === "desativar" ? "Desativar" : "Reativar"}
        destructive={confirmAction === "desativar"}
        pending={pending}
        onConfirm={confirmToggle}
      />
    </PageShell>
  );
}
