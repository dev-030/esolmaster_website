import { Minus, TrendingDown, TrendingUp, type AppIcon } from "@/webcomponents/ui/icons";
import { adminCard, adminStatValue } from "../ui";

export interface StatCard {
  title: string;
  value: number;
  icon: AppIcon;
  change: number;
}

export const StatCardItem = ({ card }: { card: StatCard }) => {
  const { icon: Icon } = card;
  const Trend = card.change > 0 ? TrendingUp : card.change < 0 ? TrendingDown : Minus;
  const tone = card.change > 0 ? "text-emerald-600 dark:text-emerald-400" : card.change < 0 ? "text-rose-600 dark:text-rose-400" : "text-shell-muted";
  return (
    <div className={`${adminCard} p-5`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-shell-secondary">{card.title}</p>
        <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-shell-muted" />
      </div>
      <p className={`mt-3 ${adminStatValue}`}>{card.value.toLocaleString()}</p>
      <p className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${tone}`}>
        <Trend strokeWidth={2} aria-hidden="true" className="h-3.5 w-3.5" />
        {card.change === 0 ? (
          <span className="font-normal">Same as last month</span>
        ) : (
          <>
            <span className="tabular-nums">{card.change > 0 ? "+" : ""}{card.change}%</span>{" "}
            <span className="font-normal text-shell-muted">on last month</span>
          </>
        )}
      </p>
    </div>
  );
};
