import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarTooltip } from "./BarToolTip";
import { adminCard, adminCardHeader, adminCardTitle, CHART_BLUE, CHART_GREEN } from "../ui";

interface WeeklyActivity {
  day: string;
  tasksCreated: number;
  tasksScheduled: number;
}

const Legend = ({ color, label }: { color: string; label: string }) => (
  <span className="flex items-center gap-1.5 text-xs text-shell-secondary">
    <span className="h-2 w-2 rounded-full" style={{ background: color }} />
    {label}
  </span>
);

export const TeacherActivityCard = ({ weeklyActivityData }: { weeklyActivityData: WeeklyActivity[] }) => (
  <section className={adminCard}>
    <div className={adminCardHeader}>
      <h2 className={adminCardTitle}>Teacher activity</h2>
      <div className="flex items-center gap-4">
        <Legend color={CHART_BLUE} label="Created" />
        <Legend color={CHART_GREEN} label="Assigned" />
      </div>
    </div>
    <div className="px-3 pb-3 pt-5">
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={weeklyActivityData} barCategoryGap="30%" barGap={3}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
          <Tooltip content={<BarTooltip />} />
          <Bar dataKey="tasksCreated" name="Activities created" fill={CHART_BLUE} radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Bar dataKey="tasksScheduled" name="Activities assigned" fill={CHART_GREEN} radius={[3, 3, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </section>
);
