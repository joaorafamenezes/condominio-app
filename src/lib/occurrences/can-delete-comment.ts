import type { Comment } from "@/lib/types/database";

type CanDeleteCommentParams = {
  comment: Pick<
    Comment,
    | "kind"
    | "deleted_at"
    | "author_type"
    | "author_resident_id"
    | "author_staff_id"
  >;
  audience: "portal" | "dashboard";
  currentActorId: string;
  occurrenceClosed: boolean;
};

export function canDeleteComment({
  comment,
  audience,
  currentActorId,
  occurrenceClosed,
}: CanDeleteCommentParams): boolean {
  if (occurrenceClosed) return false;
  if (comment.kind !== "livre") return false;
  if (comment.deleted_at) return false;

  if (audience === "portal") {
    return comment.author_resident_id === currentActorId;
  }

  if (comment.author_type === "resident") {
    return true;
  }

  return comment.author_staff_id === currentActorId;
}

export function commentRemovalPlaceholder(
  deletedBy: Comment["deleted_by"]
): string {
  if (deletedBy === "equipe") {
    return "Comentário removido pela equipe";
  }
  return "Comentário removido pelo autor";
}
