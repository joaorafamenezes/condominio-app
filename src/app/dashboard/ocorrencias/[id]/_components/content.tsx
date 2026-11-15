"use client";

import { OccurrenceDetailView } from "@/components/occurrence-detail";
import type { OccurrenceDetail } from "@/lib/occurrences/queries";
import type { OccurrenceStatus } from "@/lib/constants/statuses";
import {
  addStaffCommentAction,
  changeOccurrenceStatusAction,
  deleteStaffCommentAction,
} from "../_actions/occurrence-actions";

type Props = {
  occurrence: OccurrenceDetail;
  currentActorId: string;
};

export function DashboardOccurrenceDetailContent({
  occurrence,
  currentActorId,
}: Props) {
  return (
    <OccurrenceDetailView
      audience="dashboard"
      occurrence={occurrence}
      listHref="/dashboard/ocorrencias"
      currentActorId={currentActorId}
      onAddComment={(values) => addStaffCommentAction(occurrence.id, values)}
      onDeleteComment={(commentId) =>
        deleteStaffCommentAction(occurrence.id, commentId)
      }
      onChangeStatus={(status: OccurrenceStatus, comment: string) =>
        changeOccurrenceStatusAction(occurrence.id, { status, comment })
      }
    />
  );
}
