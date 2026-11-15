import {
  canDeleteComment,
  commentRemovalPlaceholder,
} from "@/lib/occurrences/can-delete-comment";
import type { Comment } from "@/lib/types/database";

function baseComment(
  overrides: Partial<
    Pick<
      Comment,
      | "kind"
      | "deleted_at"
      | "author_type"
      | "author_resident_id"
      | "author_staff_id"
    >
  > = {}
): Pick<
  Comment,
  | "kind"
  | "deleted_at"
  | "author_type"
  | "author_resident_id"
  | "author_staff_id"
> {
  return {
    kind: "livre",
    deleted_at: null,
    author_type: "resident",
    author_resident_id: "res-1",
    author_staff_id: null,
    ...overrides,
  };
}

describe("canDeleteComment", () => {
  describe("bloqueios comuns", () => {
    it("nega quando a ocorrência está encerrada", () => {
      expect(
        canDeleteComment({
          comment: baseComment(),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: true,
        })
      ).toBe(false);

      expect(
        canDeleteComment({
          comment: baseComment({
            author_type: "staff",
            author_resident_id: null,
            author_staff_id: "staff-1",
          }),
          audience: "dashboard",
          currentActorId: "staff-1",
          occurrenceClosed: true,
        })
      ).toBe(false);
    });

    it("nega comentário de mudança de status", () => {
      expect(
        canDeleteComment({
          comment: baseComment({ kind: "mudanca_status" }),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: false,
        })
      ).toBe(false);

      expect(
        canDeleteComment({
          comment: baseComment({
            kind: "mudanca_status",
            author_type: "staff",
            author_resident_id: null,
            author_staff_id: "staff-1",
          }),
          audience: "dashboard",
          currentActorId: "staff-1",
          occurrenceClosed: false,
        })
      ).toBe(false);
    });

    it("nega comentário já soft-deleted", () => {
      expect(
        canDeleteComment({
          comment: baseComment({ deleted_at: "2026-11-15T12:00:00.000Z" }),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: false,
        })
      ).toBe(false);
    });
  });

  describe("portal (morador)", () => {
    it("permite excluir o próprio comentário livre", () => {
      expect(
        canDeleteComment({
          comment: baseComment({ author_resident_id: "res-1" }),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: false,
        })
      ).toBe(true);
    });

    it("nega excluir comentário de outro morador", () => {
      expect(
        canDeleteComment({
          comment: baseComment({ author_resident_id: "res-2" }),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: false,
        })
      ).toBe(false);
    });

    it("nega excluir comentário de staff", () => {
      expect(
        canDeleteComment({
          comment: baseComment({
            author_type: "staff",
            author_resident_id: null,
            author_staff_id: "staff-1",
          }),
          audience: "portal",
          currentActorId: "res-1",
          occurrenceClosed: false,
        })
      ).toBe(false);
    });
  });

  describe("dashboard (equipe)", () => {
    it("permite excluir qualquer comentário livre de morador", () => {
      expect(
        canDeleteComment({
          comment: baseComment({ author_resident_id: "res-9" }),
          audience: "dashboard",
          currentActorId: "staff-1",
          occurrenceClosed: false,
        })
      ).toBe(true);
    });

    it("permite excluir o próprio comentário livre da equipe", () => {
      expect(
        canDeleteComment({
          comment: baseComment({
            author_type: "staff",
            author_resident_id: null,
            author_staff_id: "staff-1",
          }),
          audience: "dashboard",
          currentActorId: "staff-1",
          occurrenceClosed: false,
        })
      ).toBe(true);
    });

    it("nega excluir comentário livre de outro funcionário", () => {
      expect(
        canDeleteComment({
          comment: baseComment({
            author_type: "staff",
            author_resident_id: null,
            author_staff_id: "staff-2",
          }),
          audience: "dashboard",
          currentActorId: "staff-1",
          occurrenceClosed: false,
        })
      ).toBe(false);
    });
  });
});

describe("commentRemovalPlaceholder", () => {
  it("usa texto da equipe quando deleted_by é equipe", () => {
    expect(commentRemovalPlaceholder("equipe")).toBe(
      "Comentário removido pela equipe"
    );
  });

  it("usa texto do autor quando deleted_by é autor", () => {
    expect(commentRemovalPlaceholder("autor")).toBe(
      "Comentário removido pelo autor"
    );
  });
});
