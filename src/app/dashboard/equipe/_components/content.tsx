"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Staff } from "@/lib/types/database";
import {
  changeOwnPasswordAction,
  createStaffAction,
  setStaffActiveAction,
} from "../_actions/staff-actions";
import {
  emailSchema,
  fullNameSchema,
  passwordSchema,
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

const createSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  password: passwordSchema,
});

const passwordFormSchema = z
  .object({
    currentPassword: z.string().min(1, "Informe a senha atual."),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirme a nova senha."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "As senhas novas precisam ser iguais.",
    path: ["confirmPassword"],
  });

type CreateValues = z.infer<typeof createSchema>;
type PasswordValues = z.infer<typeof passwordFormSchema>;

type StaffContentProps = {
  staffList: Staff[];
  currentStaffId: string;
};

export function StaffContent({ staffList, currentStaffId }: StaffContentProps) {
  const [pending, startTransition] = useTransition();
  const [createOpen, setCreateOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<Staff | null>(null);
  const [formError, setFormError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const createForm = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: { fullName: "", email: "", password: "" },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  function onCreate(values: CreateValues) {
    setFormError("");
    startTransition(async () => {
      const result = await createStaffAction(values);
      if (!result.success) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            createForm.setError(key as keyof CreateValues, {
              message: messages?.[0],
            });
          });
        }
        if (result.message) setFormError(result.message);
        return;
      }
      toast.success(result.message);
      setCreateOpen(false);
      createForm.reset();
    });
  }

  function onChangePassword(values: PasswordValues) {
    setPasswordError("");
    startTransition(async () => {
      const result = await changeOwnPasswordAction(values);
      if (!result.success) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([key, messages]) => {
            passwordForm.setError(key as keyof PasswordValues, {
              message: messages?.[0],
            });
          });
        }
        if (result.message) setPasswordError(result.message);
        return;
      }
      toast.success(result.message);
      setPasswordOpen(false);
      passwordForm.reset();
    });
  }

  function confirmToggle() {
    if (!confirmTarget) return;
    const nextActive = !confirmTarget.is_active;
    startTransition(async () => {
      const result = await setStaffActiveAction(confirmTarget.id, nextActive);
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
          <h1 className="text-2xl font-bold tracking-tight">Equipe</h1>
          <p className="mt-1 text-muted-foreground">
            Cadastre funcionários e gerencie o acesso ao dashboard.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setPasswordOpen(true)}>
            Trocar minha senha
          </Button>
          <Button
            onClick={() => {
              setFormError("");
              createForm.reset();
              setCreateOpen(true);
            }}
          >
            Cadastrar funcionário
          </Button>
        </div>
      </div>

      <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Lista da equipe</CardTitle>
          <CardDescription>A senha nunca aparece nesta lista.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Nome</th>
                  <th className="py-2 pr-3 font-semibold">E-mail</th>
                  <th className="py-2 pr-3 font-semibold">Situação</th>
                  <th className="py-2 font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {staffList.map((member) => (
                  <tr key={member.id} className="border-b border-border/70">
                    <td className="py-3 pr-3 font-medium">
                      {member.full_name}
                      {member.id === currentStaffId ? (
                        <span className="ml-2 text-xs text-muted-foreground">
                          (você)
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3">{member.email}</td>
                    <td className="py-3 pr-3">
                      <Badge
                        variant={member.is_active ? "default" : "secondary"}
                      >
                        {member.is_active ? "Ativo" : "Desativado"}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <Button
                        size="sm"
                        variant={member.is_active ? "destructive" : "outline"}
                        onClick={() => setConfirmTarget(member)}
                      >
                        {member.is_active ? "Desativar" : "Reativar"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="rounded-xl shadow-elevation-3 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Cadastrar funcionário</DialogTitle>
          </DialogHeader>
          <form onSubmit={createForm.handleSubmit(onCreate)}>
            <FieldGroup>
              <Field
                data-invalid={Boolean(createForm.formState.errors.fullName)}
              >
                <FieldLabel htmlFor="fullName">Nome completo</FieldLabel>
                <Input id="fullName" {...createForm.register("fullName")} />
                <FieldError>
                  {createForm.formState.errors.fullName?.message}
                </FieldError>
              </Field>
              <Field data-invalid={Boolean(createForm.formState.errors.email)}>
                <FieldLabel htmlFor="email">E-mail</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  {...createForm.register("email")}
                />
                <FieldError>
                  {createForm.formState.errors.email?.message}
                </FieldError>
              </Field>
              <Field
                data-invalid={Boolean(createForm.formState.errors.password)}
              >
                <FieldLabel htmlFor="password">Senha</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  {...createForm.register("password")}
                />
                <FieldError>
                  {createForm.formState.errors.password?.message}
                </FieldError>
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

      <Dialog open={passwordOpen} onOpenChange={setPasswordOpen}>
        <DialogContent className="rounded-xl shadow-elevation-3 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Trocar minha senha</DialogTitle>
          </DialogHeader>
          <form onSubmit={passwordForm.handleSubmit(onChangePassword)}>
            <FieldGroup>
              <Field
                data-invalid={Boolean(
                  passwordForm.formState.errors.currentPassword
                )}
              >
                <FieldLabel htmlFor="currentPassword">Senha atual</FieldLabel>
                <Input
                  id="currentPassword"
                  type="password"
                  {...passwordForm.register("currentPassword")}
                />
                <FieldError>
                  {passwordForm.formState.errors.currentPassword?.message}
                </FieldError>
              </Field>
              <Field
                data-invalid={Boolean(
                  passwordForm.formState.errors.newPassword
                )}
              >
                <FieldLabel htmlFor="newPassword">Nova senha</FieldLabel>
                <Input
                  id="newPassword"
                  type="password"
                  {...passwordForm.register("newPassword")}
                />
                <FieldError>
                  {passwordForm.formState.errors.newPassword?.message}
                </FieldError>
              </Field>
              <Field
                data-invalid={Boolean(
                  passwordForm.formState.errors.confirmPassword
                )}
              >
                <FieldLabel htmlFor="confirmPassword">
                  Confirmar nova senha
                </FieldLabel>
                <Input
                  id="confirmPassword"
                  type="password"
                  {...passwordForm.register("confirmPassword")}
                />
                <FieldError>
                  {passwordForm.formState.errors.confirmPassword?.message}
                </FieldError>
              </Field>
              {passwordError ? (
                <Alert variant="destructive">
                  <AlertDescription>{passwordError}</AlertDescription>
                </Alert>
              ) : null}
              <Button type="submit" disabled={pending}>
                {pending ? "Salvando..." : "Atualizar senha"}
              </Button>
            </FieldGroup>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        onOpenChange={(open) => !open && setConfirmTarget(null)}
        title={
          confirmTarget?.is_active
            ? "Desativar funcionário?"
            : "Reativar funcionário?"
        }
        description={
          confirmTarget?.is_active
            ? "A conta deixa de entrar no dashboard. É preciso manter pelo menos um ativo."
            : "A conta volta a entrar com a mesma senha de antes."
        }
        confirmLabel={confirmTarget?.is_active ? "Desativar" : "Reativar"}
        destructive={Boolean(confirmTarget?.is_active)}
        pending={pending}
        onConfirm={confirmToggle}
      />
    </PageShell>
  );
}
