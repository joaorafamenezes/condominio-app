import type { OccurrenceCategory } from "@/lib/constants/categories";
import type { OccurrenceStatus } from "@/lib/constants/statuses";

export type Resident = {
  id: string;
  full_name: string;
  email: string;
  unit: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Staff = {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Occurrence = {
  id: string;
  title: string;
  description: string;
  category: OccurrenceCategory;
  location: string;
  photo_path: string | null;
  status: OccurrenceStatus;
  author_resident_id: string;
  opened_at: string;
  created_at: string;
  updated_at: string;
};

export type CommentKind = "livre" | "mudanca_status";
export type CommentDeletedBy = "autor" | "equipe";

export type Comment = {
  id: string;
  occurrence_id: string;
  body: string | null;
  kind: CommentKind;
  author_type: "resident" | "staff";
  author_resident_id: string | null;
  author_staff_id: string | null;
  created_at: string;
  deleted_at: string | null;
  deleted_by: CommentDeletedBy | null;
};

export type StatusHistory = {
  id: string;
  occurrence_id: string;
  status: OccurrenceStatus;
  actor_type: "resident" | "staff";
  actor_resident_id: string | null;
  actor_staff_id: string | null;
  created_at: string;
};
