"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { StatusBadge } from "@/components/status-badge";
import { StatusChangeDialog } from "@/components/status-change-dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getCategoryLabel } from "@/lib/constants/categories";
import {
  isClosedStatus,
  OCCURRENCE_STATUSES,
  type OccurrenceStatus,
} from "@/lib/constants/statuses";
import { formatDateTime, formatOccurrenceDate } from "@/lib/date";
import {
  canDeleteComment,
  commentRemovalPlaceholder,
} from "@/lib/occurrences/can-delete-comment";
import type { OccurrenceDetail } from "@/lib/occurrences/queries";

const commentSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Escreva um comentário antes de enviar.")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres."),
});

type CommentValues = z.infer<typeof commentSchema>;

type OccurrenceDetailViewProps = {
  audience: "portal" | "dashboard";
  occurrence: OccurrenceDetail;
  listHref: string;
  currentActorId: string;
  onAddComment: (values: CommentValues) => Promise<{
    success: boolean;
    message?: string;
    errors?: Record<string, string[]>;
  }>;
  onDeleteComment: (commentId: string) => Promise<{
    success: boolean;
    message?: string;
  }>;
  onChangeStatus?: (
    status: OccurrenceStatus,
    comment: string
  ) => Promise<{
    success: boolean;
    message?: string;
    errors?: Record<string, string[]>;
  }>;
};

export function OccurrenceDetailView({
  audience,
  occurrence,
  listHref,
  currentActorId,
  onAddComment,
  onDeleteComment,
  onChangeStatus,
}: OccurrenceDetailViewProps) {
  const [pending, startTransition] = useTransition();
  const [commentError, setCommentError] = useState("");
  const [pendingStatus, setPendingStatus] = useState<OccurrenceStatus | null>(
    null
  );
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const closed = isClosedStatus(occurrence.status);

  const form = useForm<CommentValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: { body: "" },
  });

  function submitComment(values: CommentValues) {
    setCommentError("");
    startTransition(async () => {
      const result = await onAddComment(values);
      if (!result.success) {
        if (result.errors?.body?.[0]) {
          form.setError("body", { message: result.errors.body[0] });
        }
        if (result.message) setCommentError(result.message);
        return;
      }
      form.reset();
      toast.success("Comentário publicado.");
    });
  }

  function requestStatusChange(status: OccurrenceStatus) {
    if (!onChangeStatus) return;
    setPendingStatus(status);
  }

  function confirmStatusChange(comment: string) {
    if (!onChangeStatus || !pendingStatus) return;
    startTransition(async () => {
      const result = await onChangeStatus(pendingStatus, comment);
      if (!result.success) {
        toast.error(
          result.errors?.comment?.[0] ??
            result.message ??
            "Não foi possível mudar o status."
        );
        return;
      }
      toast.success(result.message);
      setPendingStatus(null);
    });
  }

  function confirmDeleteComment() {
    if (!deleteTargetId) return;
    startTransition(async () => {
      const result = await onDeleteComment(deleteTargetId);
      if (!result.success) {
        toast.error(result.message ?? "Não foi possível excluir o comentário.");
        return;
      }
      toast.success("Comentário excluído.");
      setDeleteTargetId(null);
    });
  }

  return (
    <PageShell>
      <Link
        href={listHref}
        className="text-sm font-semibold text-primary hover:underline"
      >
        Voltar à lista
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StatusBadge status={occurrence.status} />
        <span className="text-sm text-muted-foreground">
          {getCategoryLabel(occurrence.category)}
        </span>
        <span className="text-sm text-muted-foreground">
          {formatOccurrenceDate(occurrence.opened_at)}
        </span>
      </div>

      <h1 className="mt-3 text-2xl font-bold tracking-tight md:text-[28px]">
        {occurrence.title}
      </h1>

      <div className="mt-3 flex flex-col gap-1 text-sm text-muted-foreground">
        <p>
          Aberto por {occurrence.author.full_name} · {occurrence.author.unit}
        </p>
        <p>Local: {occurrence.location}</p>
        {audience === "dashboard" ? (
          <>
            <p>E-mail: {occurrence.author.email}</p>
            <p>Telefone: {occurrence.author.phone}</p>
          </>
        ) : null}
      </div>

      <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Descrição</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-6 text-foreground">
            {occurrence.description}
          </p>
          {occurrence.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={occurrence.photo_url}
              alt="Foto da ocorrência"
              className="mt-4 w-full rounded-lg object-cover"
            />
          ) : null}
        </CardContent>
      </Card>

      {audience === "dashboard" && onChangeStatus && !closed ? (
        <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
          <CardHeader>
            <CardTitle>Mudar status</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {OCCURRENCE_STATUSES.filter(
              (item) => item.value !== occurrence.status
            ).map((item) => (
              <Button
                key={item.value}
                type="button"
                variant={
                  item.value === "cancelado"
                    ? "destructive"
                    : item.value === "resolvido"
                      ? "default"
                      : "outline"
                }
                disabled={pending}
                onClick={() => requestStatusChange(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Histórico de status</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-3">
            {occurrence.history.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <StatusBadge status={item.status} />
                <span className="text-muted-foreground">
                  {item.actor_name} · {formatDateTime(item.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="mt-6 rounded-lg border-border shadow-elevation-1">
        <CardHeader>
          <CardTitle>Conversa</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {occurrence.comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum comentário ainda.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {occurrence.comments.map((comment) => {
                const removed = Boolean(comment.deleted_at);
                const showDelete = canDeleteComment({
                  comment,
                  audience,
                  currentActorId,
                  occurrenceClosed: closed,
                });

                return (
                  <li
                    key={comment.id}
                    className="rounded-md border border-border p-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="text-sm font-semibold">
                        {comment.author_name}
                        <span className="ml-2 text-xs font-medium text-muted-foreground">
                          {comment.author_type === "resident"
                            ? "Morador"
                            : "Equipe"}
                          {comment.author_unit
                            ? ` · ${comment.author_unit}`
                            : ""}
                        </span>
                        {comment.kind === "mudanca_status" ? (
                          <Badge
                            variant="outline"
                            className="ml-2 align-middle"
                          >
                            Mudança de status
                          </Badge>
                        ) : null}
                      </div>
                      {showDelete ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={pending}
                          onClick={() => setDeleteTargetId(comment.id)}
                        >
                          Excluir
                        </Button>
                      ) : null}
                    </div>
                    {removed ? (
                      <p className="mt-2 text-sm italic text-muted-foreground">
                        {commentRemovalPlaceholder(comment.deleted_by)}
                      </p>
                    ) : (
                      <p className="mt-2 whitespace-pre-wrap text-sm">
                        {comment.body}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatDateTime(comment.created_at)}
                      {comment.deleted_at
                        ? ` · Removido em ${formatDateTime(comment.deleted_at)}`
                        : ""}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}

          {!closed ? (
            <form onSubmit={form.handleSubmit(submitComment)}>
              <FieldGroup>
                <Field data-invalid={Boolean(form.formState.errors.body)}>
                  <FieldLabel htmlFor="body">Novo comentário</FieldLabel>
                  <Textarea id="body" rows={3} {...form.register("body")} />
                  <FieldError>{form.formState.errors.body?.message}</FieldError>
                </Field>
                {commentError ? (
                  <Alert variant="destructive">
                    <AlertDescription>{commentError}</AlertDescription>
                  </Alert>
                ) : null}
                <Button type="submit" disabled={pending}>
                  {pending ? "Publicando..." : "Publicar comentário"}
                </Button>
              </FieldGroup>
            </form>
          ) : null}
        </CardContent>
      </Card>

      <StatusChangeDialog
        open={Boolean(pendingStatus)}
        currentStatus={occurrence.status}
        nextStatus={pendingStatus}
        pending={pending}
        onOpenChange={(open) => !open && setPendingStatus(null)}
        onConfirm={confirmStatusChange}
      />

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        title="Excluir comentário?"
        description="O texto some e não volta. Um rastro de remoção permanece na conversa."
        confirmLabel="Excluir"
        destructive
        pending={pending}
        onConfirm={confirmDeleteComment}
        onOpenChange={(open) => !open && setDeleteTargetId(null)}
      />
    </PageShell>
  );
}
