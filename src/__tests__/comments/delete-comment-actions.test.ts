/**
 * @jest-environment node
 */

import {
  createAdminClientMock,
  createQueryBuilder,
} from "@/__tests__/helpers/supabase-mock";
import type { Comment } from "@/lib/types/database";

jest.mock("next/cache", () => ({
  revalidatePath: jest.fn(),
}));

jest.mock("@/lib/session/resident", () => ({
  requireResident: jest.fn(),
}));

jest.mock("@/lib/session/staff", () => ({
  requireStaff: jest.fn(),
}));

jest.mock("@/lib/supabase/admin", () => ({
  createAdminClient: jest.fn(),
}));

import { requireResident } from "@/lib/session/resident";
import { requireStaff } from "@/lib/session/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { deleteResidentCommentAction } from "@/app/portal/(app)/ocorrencias/[id]/_actions/delete-comment";
import {
  addStaffCommentAction,
  changeOccurrenceStatusAction,
  deleteStaffCommentAction,
} from "@/app/dashboard/ocorrencias/[id]/_actions/occurrence-actions";
import { addResidentCommentAction } from "@/app/portal/(app)/ocorrencias/[id]/_actions/add-comment";

const requireResidentMock = requireResident as jest.MockedFunction<
  typeof requireResident
>;
const requireStaffMock = requireStaff as jest.MockedFunction<
  typeof requireStaff
>;
const createAdminClientMocked = createAdminClient as jest.MockedFunction<
  typeof createAdminClient
>;

const occurrenceId = "occ-1";
const commentId = "cmt-1";

function residentComment(overrides: Partial<Comment> = {}): Comment {
  return {
    id: commentId,
    occurrence_id: occurrenceId,
    body: "texto original",
    kind: "livre",
    author_type: "resident",
    author_resident_id: "res-1",
    author_staff_id: null,
    created_at: "2026-11-15T10:00:00.000Z",
    deleted_at: null,
    deleted_by: null,
    ...overrides,
  };
}

function staffComment(overrides: Partial<Comment> = {}): Comment {
  return residentComment({
    author_type: "staff",
    author_resident_id: null,
    author_staff_id: "staff-1",
    ...overrides,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  requireResidentMock.mockResolvedValue({
    id: "res-1",
    full_name: "Morador Um",
    email: "m1@example.com",
    unit: "A101",
    phone: "11999999999",
    is_active: true,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
  });
  requireStaffMock.mockResolvedValue({
    userId: "auth-1",
    staff: {
      id: "staff-1",
      auth_user_id: "auth-1",
      full_name: "Func Um",
      email: "f1@example.com",
      is_active: true,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  });
});

describe("deleteResidentCommentAction", () => {
  it("soft-delete do próprio comentário livre com deleted_by=autor", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({ data: residentComment() });
    const commentUpdate = createQueryBuilder({ data: null, error: null });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect, () => commentUpdate],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, commentId);

    expect(result).toEqual({ success: true });
    expect(commentUpdate.update).toHaveBeenCalledWith({
      body: null,
      deleted_at: expect.any(String),
      deleted_by: "autor",
    });
    expect(commentUpdate.is).toHaveBeenCalledWith("deleted_at", null);
  });

  it("recusa exclusão do comentário de outro morador sem mutar", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({
      data: residentComment({ author_resident_id: "res-2" }),
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, commentId);

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/próprios comentários/i);
  });

  it("recusa exclusão de mudanca_status", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "em_analise" },
    });
    const commentSelect = createQueryBuilder({
      data: residentComment({ kind: "mudanca_status" }),
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, commentId);

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/mudança de status/i);
  });

  it("recusa exclusão em ocorrência encerrada", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "resolvido" },
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, commentId);

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/encerrada/i);
  });

  it("recusa comentário já removido", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({
      data: residentComment({
        body: null,
        deleted_at: "2026-11-15T11:00:00.000Z",
        deleted_by: "autor",
      }),
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, commentId);

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/já foi removido/i);
  });

  it("não segue sem sessão de morador", async () => {
    requireResidentMock.mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(
      deleteResidentCommentAction(occurrenceId, commentId)
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(createAdminClientMocked).not.toHaveBeenCalled();
  });

  it("recusa commentId que não pertence à ocorrência", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({ data: null });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect],
      }) as never
    );

    const result = await deleteResidentCommentAction(occurrenceId, "cmt-outro");

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/não encontrado/i);
    expect(commentSelect.eq).toHaveBeenCalledWith(
      "occurrence_id",
      occurrenceId
    );
  });
});

describe("deleteStaffCommentAction", () => {
  it("soft-delete de comentário de morador com deleted_by=equipe", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({ data: residentComment() });
    const commentUpdate = createQueryBuilder({ data: null, error: null });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect, () => commentUpdate],
      }) as never
    );

    const result = await deleteStaffCommentAction(occurrenceId, commentId);

    expect(result).toEqual({ success: true });
    expect(commentUpdate.update).toHaveBeenCalledWith({
      body: null,
      deleted_at: expect.any(String),
      deleted_by: "equipe",
    });
  });

  it("recusa exclusão de comentário de outro funcionário", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentSelect = createQueryBuilder({
      data: staffComment({ author_staff_id: "staff-2" }),
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentSelect],
      }) as never
    );

    const result = await deleteStaffCommentAction(occurrenceId, commentId);

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/não pode excluir/i);
  });
});

describe("cadastro de comentário", () => {
  it("recusa add do morador em ocorrência encerrada", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "cancelado" },
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
      }) as never
    );

    const result = await addResidentCommentAction(occurrenceId, {
      body: "não deveria entrar",
    });

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/encerrada/i);
  });

  it("cria comentário livre do staff em ocorrência aberta", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "em_execucao" },
    });
    const commentInsert = createQueryBuilder({ data: null, error: null });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder],
        comments: [() => commentInsert],
      }) as never
    );

    const result = await addStaffCommentAction(occurrenceId, {
      body: "Atualização da equipe",
    });

    expect(result).toEqual({ success: true });
    expect(commentInsert.insert).toHaveBeenCalledWith({
      occurrence_id: occurrenceId,
      body: "Atualização da equipe",
      kind: "livre",
      author_type: "staff",
      author_staff_id: "staff-1",
    });
  });

  it("mudança de status grava comentário kind=mudanca_status", async () => {
    const occurrenceBuilder = createQueryBuilder({
      data: { id: occurrenceId, status: "aberto" },
    });
    const commentInsert = createQueryBuilder({ data: null, error: null });
    const occurrenceUpdate = createQueryBuilder({ data: null, error: null });
    const historyInsert = createQueryBuilder({ data: null, error: null });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => occurrenceBuilder, () => occurrenceUpdate],
        comments: [() => commentInsert],
        status_history: [() => historyInsert],
      }) as never
    );

    const result = await changeOccurrenceStatusAction(occurrenceId, {
      status: "em_analise",
      comment: "Encaminhado para análise",
    });

    expect(result.success).toBe(true);
    expect(commentInsert.insert).toHaveBeenCalledWith({
      occurrence_id: occurrenceId,
      body: "Encaminhado para análise",
      kind: "mudanca_status",
      author_type: "staff",
      author_staff_id: "staff-1",
    });
  });
});
