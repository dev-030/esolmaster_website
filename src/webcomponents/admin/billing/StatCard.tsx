import { Minus, TrendingDown, TrendingUp, type AppIcon } from "@/webcomponents/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { adminCard, adminStatValue } from "../ui";

interface StatCardProps {
  label: string;
  value: string | number;
  change?: number; // percentage on last month
  icon?: AppIcon;
  isLoading?: boolean;
}

// Same card as the admin dashboard stats.
export const StatCard = ({ label, value, change, icon: Icon, isLoading = false }: StatCardProps) => {
  const Trend = change === undefined || change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown;
  const tone = !change ? "text-shell-muted" : change > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400";
  return (
    <div className={`${adminCard} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-shell-secondary">{label}</p>
        {Icon && <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-shell-muted" />}
      </div>
      {isLoading ? (
        <>
          <Skeleton className="mt-4 h-8 w-20 bg-shell-ink/10" />
          <Skeleton className="mt-3 h-3 w-28 bg-shell-ink/10" />
        </>
      ) : (
        <>
          <p className={`mt-3 ${adminStatValue}`}>{value}</p>
          {change !== undefined && (
            <p className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${tone}`}>
              <Trend strokeWidth={2} aria-hidden="true" className="h-3.5 w-3.5" />
              {change === 0 ? (
                <span className="font-normal">Same as last month</span>
              ) : (
                <>
                  <span className="tabular-nums">{change > 0 ? "+" : ""}{change}%</span>{" "}
                  <span className="font-normal text-shell-muted">on last month</span>
                </>
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
};
