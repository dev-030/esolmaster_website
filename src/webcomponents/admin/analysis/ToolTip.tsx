/* eslint-disable @typescript-eslint/no-explicit-any */
import { adminTooltip, CHART_BLUE } from "../ui";

const Row = ({ color, name, value }: { color: string; name: string; value: number }) => (
  <div className="flex items-center gap-2">
    <span className="h-2 w-2 rounded-full" style={{ background: color }} />
    <span>{name}</span>
    <span className="ml-auto pl-3 font-medium text-shell-ink tabular-nums">{value?.toLocaleString()}</span>
  </div>
);

export const EngagementTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={adminTooltip}>
      <p className="mb-1 font-medium text-shell-ink">{label}</p>
      {payload.map((p: any) => <Row key={p.name} color={p.color} name={p.name} value={p.value} />)}
    </div>
  );
};

export const TasksTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={adminTooltip}>
      <p className="mb-1 font-medium text-shell-ink">{label}</p>
      <Row color={CHART_BLUE} name="Attempts" value={payload[0]?.value} />
    </div>
  );
};
