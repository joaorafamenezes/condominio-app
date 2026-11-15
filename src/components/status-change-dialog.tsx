"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import {
  CLOSED_STATUSES,
  getStatusLabel,
  type OccurrenceStatus,
} from "@/lib/constants/statuses";

const statusCommentSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(1, "Explique a mudança de status com um comentário.")
    .max(1000, "O comentário deve ter no máximo 1000 caracteres."),
});

type StatusCommentValues = z.infer<typeof statusCommentSchema>;

type StatusChangeDialogProps = {
  open: boolean;
  currentStatus: OccurrenceStatus;
  nextStatus: OccurrenceStatus | null;
  pending?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (comment: string) => void;
};

export function StatusChangeDialog({
  open,
  currentStatus,
  nextStatus,
  pending = false,
  onOpenChange,
  onConfirm,
}: StatusChangeDialogProps) {
  const form = useForm<StatusCommentValues>({
    resolver: zodResolver(statusCommentSchema),
    defaultValues: { comment: "" },
  });

  useEffect(() => {
    if (open) {
      form.reset({ comment: "" });
    }
  }, [open, form, nextStatus]);

  if (!nextStatus) {
    return null;
  }

  const isClosing = CLOSED_STATUSES.includes(nextStatus);
  const nextLabel = getStatusLabel(nextStatus);

  function handleSubmit(values: StatusCommentValues) {
    onConfirm(values.comment);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl shadow-elevation-3 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Confirmar mudança de status</DialogTitle>
          <DialogDescription>
            {isClosing
              ? `A ocorrência será marcada como ${nextLabel.toLowerCase()}. Depois disso, ela não recebe novos comentários e não volta a um status aberto.`
              : `A equipe e o morador verão a atualização para ${nextLabel.toLowerCase()} junto com o seu comentário.`}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2.5">
          <StatusBadge status={currentStatus} />
          <span className="text-sm text-muted-foreground" aria-hidden>
            →
          </span>
          <StatusBadge status={nextStatus} />
        </div>

        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FieldGroup>
            <Field data-invalid={Boolean(form.formState.errors.comment)}>
              <FieldLabel htmlFor="status-change-comment">
                Comentário obrigatório
              </FieldLabel>
              <Textarea
                id="status-change-comment"
                rows={4}
                placeholder="Descreva o motivo ou o que está acontecendo nesta mudança."
                disabled={pending}
                {...form.register("comment")}
              />
              <FieldError>{form.formState.errors.comment?.message}</FieldError>
            </Field>
          </FieldGroup>

          <DialogFooter className="mt-4 gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant={nextStatus === "cancelado" ? "destructive" : "default"}
              disabled={pending}
            >
              {pending
                ? "Salvando..."
                : isClosing
                  ? `Encerrar como ${nextLabel}`
                  : `Mudar para ${nextLabel}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
