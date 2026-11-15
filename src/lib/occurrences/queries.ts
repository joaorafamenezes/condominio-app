import { createAdminClient } from "@/lib/supabase/admin";
import type { OccurrenceCategory } from "@/lib/constants/categories";
import type { OccurrenceStatus } from "@/lib/constants/statuses";
import type {
  Comment,
  Occurrence,
  Resident,
  Staff,
  StatusHistory,
} from "@/lib/types/database";

export type OccurrenceListItem = Occurrence & {
  author: Pick<Resident, "id" | "full_name" | "unit">;
  comment_count: number;
  photo_url: string | null;
};

export type OccurrenceDetail = Occurrence & {
  author: Pick<Resident, "id" | "full_name" | "unit" | "email" | "phone">;
  photo_url: string | null;
  comments: Array<
    Comment & {
      author_name: string;
      author_unit: string | null;
    }
  >;
  history: Array<
    StatusHistory & {
      actor_name: string;
    }
  >;
};

async function signedPhotoUrl(path: string | null) {
  if (!path) return null;
  const admin = createAdminClient();
  const { data } = await admin.storage
    .from("occurrence-photos")
    .createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? null;
}

export async function listOccurrences(params: {
  status?: OccurrenceStatus | "todos";
  category?: OccurrenceCategory | "todas";
  page?: number;
  pageSize?: number;
}) {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const admin = createAdminClient();
  let query = admin
    .from("occurrences")
    .select(
      "*, author:residents!author_resident_id(id, full_name, unit), comments(count)",
      { count: "exact" }
    )
    .order("opened_at", { ascending: false })
    .range(from, to);

  if (params.status && params.status !== "todos") {
    query = query.eq("status", params.status);
  }
  if (params.category && params.category !== "todas") {
    query = query.eq("category", params.category);
  }

  const { data, error, count } = await query;
  if (error) {
    throw new Error(error.message);
  }

  const items: OccurrenceListItem[] = await Promise.all(
    (data ?? []).map(async (row) => {
      const commentsRel = row.comments as unknown as Array<{
        count: number;
      }> | null;
      const author = row.author as Pick<Resident, "id" | "full_name" | "unit">;
      const photo_url = await signedPhotoUrl(row.photo_path);
      const { author: _a, comments: _c, ...occurrence } = row;
      return {
        ...(occurrence as Occurrence),
        author,
        comment_count: commentsRel?.[0]?.count ?? 0,
        photo_url,
      };
    })
  );

  return {
    items,
    total: count ?? 0,
    page,
    pageSize,
  };
}

export async function getOccurrenceStatusCounts(
  category?: OccurrenceCategory | "todas"
) {
  const admin = createAdminClient();
  let query = admin.from("occurrences").select("status");
  if (category && category !== "todas") {
    query = query.eq("category", category);
  }
  const { data, error } = await query;
  if (error) {
    throw new Error(error.message);
  }

  const counts: Record<string, number> = {
    todos: data?.length ?? 0,
    aberto: 0,
    em_analise: 0,
    em_execucao: 0,
    resolvido: 0,
    cancelado: 0,
  };

  for (const row of data ?? []) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }

  return counts;
}

export async function getOccurrenceDetail(
  id: string
): Promise<OccurrenceDetail | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("occurrences")
    .select(
      "*, author:residents!author_resident_id(id, full_name, unit, email, phone)"
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) {
    return null;
  }

  const { data: commentsData, error: commentsError } = await admin
    .from("comments")
    .select("*")
    .eq("occurrence_id", id)
    .order("created_at", { ascending: true });

  if (commentsError) {
    throw new Error(commentsError.message);
  }

  const { data: historyData, error: historyError } = await admin
    .from("status_history")
    .select("*")
    .eq("occurrence_id", id)
    .order("created_at", { ascending: true });

  if (historyError) {
    throw new Error(historyError.message);
  }

  const residentIds = new Set<string>();
  const staffIds = new Set<string>();

  for (const comment of commentsData ?? []) {
    if (comment.author_resident_id) residentIds.add(comment.author_resident_id);
    if (comment.author_staff_id) staffIds.add(comment.author_staff_id);
  }
  for (const item of historyData ?? []) {
    if (item.actor_resident_id) residentIds.add(item.actor_resident_id);
    if (item.actor_staff_id) staffIds.add(item.actor_staff_id);
  }

  const [{ data: residents }, { data: staffMembers }] = await Promise.all([
    residentIds.size
      ? admin
          .from("residents")
          .select("id, full_name, unit")
          .in("id", Array.from(residentIds))
      : Promise.resolve({
          data: [] as Array<Pick<Resident, "id" | "full_name" | "unit">>,
        }),
    staffIds.size
      ? admin
          .from("staff")
          .select("id, full_name")
          .in("id", Array.from(staffIds))
      : Promise.resolve({ data: [] as Array<Pick<Staff, "id" | "full_name">> }),
  ]);

  const residentMap = new Map((residents ?? []).map((r) => [r.id, r]));
  const staffMap = new Map((staffMembers ?? []).map((s) => [s.id, s]));

  const photo_url = await signedPhotoUrl(data.photo_path);
  const { author, ...occurrence } = data;

  return {
    ...(occurrence as Occurrence),
    author: author as OccurrenceDetail["author"],
    photo_url,
    comments: (commentsData ?? []).map((comment) => {
      if (comment.author_type === "resident" && comment.author_resident_id) {
        const r = residentMap.get(comment.author_resident_id);
        return {
          ...(comment as Comment),
          author_name: r?.full_name ?? "Morador",
          author_unit: r?.unit ?? null,
        };
      }
      const s = comment.author_staff_id
        ? staffMap.get(comment.author_staff_id)
        : null;
      return {
        ...(comment as Comment),
        author_name: s?.full_name ?? "Equipe",
        author_unit: null,
      };
    }),
    history: (historyData ?? []).map((item) => {
      if (item.actor_type === "resident" && item.actor_resident_id) {
        const r = residentMap.get(item.actor_resident_id);
        return {
          ...(item as StatusHistory),
          actor_name: r?.full_name ?? "Morador",
        };
      }
      const s = item.actor_staff_id ? staffMap.get(item.actor_staff_id) : null;
      return {
        ...(item as StatusHistory),
        actor_name: s?.full_name ?? "Equipe",
      };
    }),
  };
}
