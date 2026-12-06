import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EngagementTooltip } from "./ToolTip";
import { adminCard, adminCardHeader, adminCardTitle, CHART_BLUE, CHART_GREEN } from "../ui";

interface Engagement {
  day: string;
  activeUsers: number;
  taskCompletions: number;
}

const Legend = ({ color, label }: { color: string; label: string }) => (
  <span className="flex items-center gap-1.5 text-xs text-shell-secondary">
    <span className="h-2 w-2 rounded-full" style={{ background: color }} />
    {label}
  </span>
);

export const EngagementChartCard = ({ engagementData }: { engagementData: Engagement[] }) => (
  <section className={adminCard}>
    <div className={adminCardHeader}>
      <h2 className={adminCardTitle}>Engagement</h2>
      <div className="flex items-center gap-4">
        <Legend color={CHART_BLUE} label="Active users" />
        <Legend color={CHART_GREEN} label="Activities completed" />
      </div>
    </div>
    <div className="px-3 pb-3 pt-5">
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={engagementData} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="eng-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_BLUE} stopOpacity={0.18} />
              <stop offset="100%" stopColor={CHART_BLUE} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="eng-green" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_GREEN} stopOpacity={0.18} />
              <stop offset="100%" stopColor={CHART_GREEN} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={36}
            allowDecimals={false}
            tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)}
          />
          <Tooltip content={<EngagementTooltip />} />
          <Area type="monotone" dataKey="activeUsers" name="Active users" stroke={CHART_BLUE} strokeWidth={2} fill="url(#eng-blue)" dot={false} activeDot={{ r: 4, strokeWidth: 0, fill: CHART_BLUE }} />
          <Area type="monotone" dataKey="taskCompletions" name="Activities completed" stroke={CHART_GREEN} strokeWidth={2} fill="url(#eng-green)" dot={false} activeDot={{ r: 4, strokeWidth: 0, fill: CHART_GREEN }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>
);
