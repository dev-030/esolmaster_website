import { ActivityType, RecentActivity } from "@/types/admin";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity } from "@/webcomponents/ui/icons";

const DOT: Record<string, string> = {
  TASK_COMPLETED: "bg-mark-green",
  LEVEL_UP: "bg-primary",
  BADGE_EARNED: "bg-amber-500",
};

const LABEL: Record<string, string> = {
  TASK_COMPLETED: "Completed an activity",
  LEVEL_UP: "Levelled up",
  BADGE_EARNED: "Earned a badge",
};

export const RecentActivityPanel = ({
  activities,
  isLoading,
}: {
  activities: RecentActivity[];
  isLoading?: boolean;
}) => {
  return (
    <section aria-labelledby="activity-heading" className="flex h-full flex-col overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
      <div className="flex items-center gap-2.5 border-b border-shell-border px-5 py-4">
        <Activity strokeWidth={1.5} className="h-[18px] w-[18px] text-shell-muted" />
        <h2 id="activity-heading" className="text-[0.9375rem] font-medium text-shell-ink">Recent learner activity</h2>
      </div>

      <div className="min-h-[220px] flex-1 px-5 py-4">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="mb-5 flex gap-3">
              <Skeleton className="mt-1 h-2.5 w-2.5 rounded-full bg-shell-ink/10" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-24 bg-shell-ink/10" />
                <Skeleton className="h-3 w-44 bg-shell-ink/10" />
              </div>
            </div>
          ))
        ) : activities.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-shell-subtle text-shell-muted">
              <Activity strokeWidth={1.5} className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-shell-ink">No learner activity yet</p>
            <p className="mt-1 max-w-xs text-ui text-shell-muted">Finished activities, new levels and badges will show here.</p>
          </div>
        ) : (
          // A timeline: the rule on the left joins each event to the next.
          <ol className="relative ml-1 border-l border-shell-border">
            {activities.map((activity) => (
              <li key={activity.id} className="relative pb-5 pl-5 last:pb-0">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-shell-surface ${DOT[activity.type as ActivityType] || "bg-shell-muted"}`}
                />
                <p className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-ui font-semibold text-shell-ink">{activity.name}</span>
                  {activity.xpEarned > 0 && (
                    <span className="shrink-0 tabular-nums text-xs font-semibold text-emerald-700 dark:text-emerald-400">+{activity.xpEarned} XP</span>
                  )}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-shell-muted line-clamp-2">
                  {activity.message || LABEL[activity.type] || "Activity"}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
};
