import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TasksTooltip } from "./ToolTip";
import { adminCard, adminCardHeader, adminCardTitle, CHART_BLUE } from "../ui";

interface PopularTask {
  name: string;
  completions: number;
}

export const PopularTasksCard = ({ popularTasksData }: { popularTasksData: PopularTask[] }) => (
  <section className={adminCard}>
    <div className={adminCardHeader}>
      <h2 className={adminCardTitle}>Most attempted activities</h2>
    </div>
    {popularTasksData.every((t) => !t.completions) ? (
      <div className="px-5 py-12 text-center">
        <p className="text-sm font-medium text-shell-ink">No attempts yet</p>
        <p className="mt-1 text-sm text-shell-muted">Activities appear here once learners start them.</p>
      </div>
    ) : (
      <div className="px-3 pb-3 pt-5">
        <ResponsiveContainer width="100%" height={Math.max(160, popularTasksData.length * 44)}>
          <BarChart data={popularTasksData} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={180} />
            <Tooltip content={<TasksTooltip />} />
            <Bar dataKey="completions" fill={CHART_BLUE} radius={[0, 4, 4, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )}
  </section>
);
