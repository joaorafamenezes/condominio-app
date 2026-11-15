/**
 * Regressão: contagem da lista deve incluir soft-deleted
 * (comments(count) sem filtro deleted_at).
 */

import {
  createAdminClientMock,
  createQueryBuilder,
} from "@/__tests__/helpers/supabase-mock";

jest.mock("@/lib/supabase/admin", () => ({
  createAdminClient: jest.fn(),
}));

import { createAdminClient } from "@/lib/supabase/admin";
import { listOccurrences } from "@/lib/occurrences/queries";

const createAdminClientMocked = createAdminClient as jest.MockedFunction<
  typeof createAdminClient
>;

describe("listOccurrences comment_count", () => {
  it("usa comments(count) sem filtrar soft-delete e preserva o total", async () => {
    const listBuilder = createQueryBuilder({
      data: [
        {
          id: "occ-1",
          title: "Vazamento",
          description: "desc",
          category: "manutencao",
          location: "Bloco A",
          photo_path: null,
          status: "aberto",
          author_resident_id: "res-1",
          opened_at: "2026-11-15T10:00:00.000Z",
          created_at: "2026-11-15T10:00:00.000Z",
          updated_at: "2026-11-15T10:00:00.000Z",
          author: { id: "res-1", full_name: "Morador", unit: "A101" },
          // 1 ativo + 1 soft-deleted = 2 na relação count do PostgREST
          comments: [{ count: 2 }],
        },
      ],
      count: 1,
      error: null,
    });

    createAdminClientMocked.mockReturnValue(
      createAdminClientMock({
        occurrences: [() => listBuilder],
      }) as never
    );

    const result = await listOccurrences({ page: 1, pageSize: 10 });

    expect(listBuilder.select).toHaveBeenCalledWith(
      expect.stringContaining("comments(count)"),
      expect.objectContaining({ count: "exact" })
    );
    // Sem filtro de deleted_at na query de lista
    expect(listBuilder.is).not.toHaveBeenCalled();
    expect(result.items[0]?.comment_count).toBe(2);
  });
});
