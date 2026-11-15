import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { getCategoryLabel } from "@/lib/constants/categories";
import { formatOccurrenceDate } from "@/lib/date";
import type { OccurrenceListItem } from "@/lib/occurrences/queries";

type OccurrenceCardProps = {
  item: OccurrenceListItem;
  href: string;
  currentResidentId?: string;
};

export function OccurrenceCard({
  item,
  href,
  currentResidentId,
}: OccurrenceCardProps) {
  const isYou =
    currentResidentId && item.author_resident_id === currentResidentId;
  const authorLabel = isYou
    ? `${item.author.full_name} (Você)`
    : item.author.full_name;

  return (
    <Link
      href={href}
      className="block rounded-lg border border-border bg-card p-4 shadow-elevation-1 transition hover:-translate-y-px hover:shadow-elevation-2"
    >
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {getCategoryLabel(item.category)}
            </span>
            <span className="text-xs text-muted-foreground">
              {formatOccurrenceDate(item.opened_at)}
            </span>
          </div>
          <h3 className="mt-2 truncate text-base font-semibold text-foreground">
            {item.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {item.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>
              {authorLabel} · {item.author.unit}
            </span>
            <span>Local: {item.location}</span>
            <span>
              {item.comment_count}{" "}
              {item.comment_count === 1 ? "comentário" : "comentários"}
            </span>
          </div>
        </div>
        {item.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.photo_url}
            alt=""
            className="hidden size-20 shrink-0 rounded-md object-cover sm:block"
          />
        ) : null}
      </div>
    </Link>
  );
}
