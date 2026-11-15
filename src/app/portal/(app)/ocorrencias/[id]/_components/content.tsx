"use client";

import { OccurrenceDetailView } from "@/components/occurrence-detail";
import type { OccurrenceDetail } from "@/lib/occurrences/queries";
import { addResidentCommentAction } from "../_actions/add-comment";
import { deleteResidentCommentAction } from "../_actions/delete-comment";

type Props = {
  occurrence: OccurrenceDetail;
  currentActorId: string;
};

export function PortalOccurrenceDetailContent({
  occurrence,
  currentActorId,
}: Props) {
  return (
    <OccurrenceDetailView
      audience="portal"
      occurrence={occurrence}
      listHref="/portal"
      currentActorId={currentActorId}
      onAddComment={(values) => addResidentCommentAction(occurrence.id, values)}
      onDeleteComment={(commentId) =>
        deleteResidentCommentAction(occurrence.id, commentId)
      }
    />
  );
}
