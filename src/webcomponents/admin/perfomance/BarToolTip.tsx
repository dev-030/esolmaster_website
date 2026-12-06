/* eslint-disable @typescript-eslint/no-explicit-any */
import { adminTooltip } from "../ui";

export const BarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={adminTooltip}>
      <p className="mb-1 font-medium text-shell-ink">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}
          <span className="ml-auto pl-3 font-medium text-shell-ink tabular-nums">{p.value}</span>
        </div>
      ))}
    </div>
  );
};
