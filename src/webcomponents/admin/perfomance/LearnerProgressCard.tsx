import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AreaTooltip } from "./AreaToolTip";
import { adminCard, adminCardHeader, adminCardTitle, CHART_BLUE } from "../ui";

interface LearnerProgress {
  month: string;
  score: number; // average score that month, 0-100
}

export const LearnerProgressCard = ({ learnerProgressData }: { learnerProgressData: LearnerProgress[] }) => (
  <section className={adminCard}>
    <div className={adminCardHeader}>
      <h2 className={adminCardTitle}>Average learner score</h2>
      <span className="text-xs text-shell-muted">By month</span>
    </div>
    <div className="px-3 pb-3 pt-5">
      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={learnerProgressData} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="score-blue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_BLUE} stopOpacity={0.18} />
              <stop offset="100%" stopColor={CHART_BLUE} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={40} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<AreaTooltip />} />
          <Area type="monotone" dataKey="score" stroke={CHART_BLUE} strokeWidth={2} fill="url(#score-blue)" dot={false} activeDot={{ r: 4, strokeWidth: 0, fill: CHART_BLUE }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>
);
