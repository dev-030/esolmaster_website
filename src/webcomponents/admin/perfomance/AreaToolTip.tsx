import { adminTooltip, CHART_BLUE } from "../ui";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const AreaTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={adminTooltip}>
      <p className="mb-1 font-medium text-shell-ink">{label}</p>
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ background: CHART_BLUE }} />
        Average score
        <span className="ml-auto pl-3 font-medium text-shell-ink tabular-nums">{payload[0].value}%</span>
      </div>
    </div>
  );
};
