'use client';
import { PendingTaskPanel } from "./PendingTaskPanel";
import { RecentActivityPanel } from "./RecentActivityPanel";
import { MockTestsPanel } from "./MockTestsPanel";
import { useGetAdminDashboardQuery } from "@/api/admin";
import { useGetTasks } from "@/api/task";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import {
  BadgePoundSterling,
  CalendarCheck,
  ChartPie,
  ChevronRight,
  CircleCheck,
  FileText,
  Folder,
  Minus,
  Plus,
  TrendingDown,
  TrendingUp,
  UserPlus,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

type Stat = {
  label: string;
  value: number;
  change: number;
  direction: "increase" | "decrease" | "neutral";
  icon: LucideIcon;
};

const StatCard = ({ stat }: { stat: Stat }) => {
  const flat = stat.direction === "neutral" || stat.change === 0;
  const up = !flat && stat.direction === "increase";
  const Trend = flat ? Minus : up ? TrendingUp : TrendingDown;
  const tone = flat
    ? "text-shell-muted"
    : up
      ? "text-emerald-700 dark:text-emerald-400"
      : "text-rose-700 dark:text-rose-400";
  const Icon = stat.icon;
  return (
    <div className="rounded-xl border border-shell-border bg-shell-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-shell-secondary">{stat.label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-shell-subtle text-shell-muted">
          <Icon strokeWidth={1.75} aria-hidden="true" className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-[2rem] font-semibold leading-none tracking-[-0.02em] text-shell-ink tabular-nums">
        {stat.value.toLocaleString("en-GB")}
      </p>
      <p className={`mt-3 flex items-center gap-1.5 text-xs font-medium ${tone}`}>
        <Trend strokeWidth={2} aria-hidden="true" className="h-3.5 w-3.5" />
        {flat ? (
          <span>Same as last month</span>
        ) : (
          <span>
            <span className="tabular-nums">{up ? "+" : ""}{stat.change}%</span>{" "}
            <span className="font-normal text-shell-muted">on last month</span>
          </span>
        )}
      </p>
    </div>
  );
};

const SHORTCUTS = [
  { label: "Content library", hint: "Activities and lessons", href: "/content-library", icon: Folder },
  { label: "Users", hint: "Learners, teachers and admins", href: "/users", icon: UsersRound },
  { label: "Packages", hint: "Plans and prices", href: "/packages", icon: BadgePoundSterling },
  { label: "Analytics", hint: "Engagement and popular activities", href: "/analysis", icon: ChartPie },
  { label: "Reports", hint: "Progress, revenue and user reports", href: "/admin_reports", icon: FileText },
];

export const AdminDashboard = () => {
  // TanStack Query keeps the last data while refetching, so no local cache is needed.
  const { data, isLoading } = useGetAdminDashboardQuery();
  // Same query as the first page of the approval panel, so it shares that request.
  const { data: pending } = useGetTasks({ page: 1, limit: 4, status: "PENDING_APPROVAL" });
  const waiting = pending?.meta?.total;
  const stat = (
    label: string,
    icon: LucideIcon,
    item?: { value?: number; changePercentage?: number; direction?: Stat["direction"] }
  ): Stat => ({
    label,
    icon,
    value: item?.value || 0,
    change: item?.changePercentage || 0,
    direction: item?.direction || "neutral",
  });
  const stats = [
    stat("Total users", UsersRound, data?.totalUsers),
    stat("New sign-ups", UserPlus, data?.newSignups),
    stat("Activities set", CalendarCheck, data?.totalScheduledTasks),
    stat("Activities completed", CircleCheck, data?.completedScheduledTasks),
  ];
  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
  const summary =
    waiting === undefined
      ? null
      : waiting === 0
        ? "Nothing is waiting for approval."
        : `${waiting} ${waiting === 1 ? "activity is" : "activities are"} waiting for your approval.`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page font-medium tracking-[-0.02em] text-shell-ink">Dashboard</h1>
          <p className="mt-0.5 text-sm text-shell-secondary">
            {today}
            {summary && <span>. {summary}</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/mock-tests?mockId=new"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-shell-border bg-shell-surface px-3.5 text-ui font-medium text-shell-ink hover:bg-shell-subtle sm:h-9 transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none"
          >
            <Plus strokeWidth={2} className="h-4 w-4 text-shell-muted" />
            New mock test
          </Link>
          <Link
            href="/assign-task"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-3.5 text-ui font-medium text-white hover:bg-primary-hover sm:h-9 transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none"
          >
            <Plus strokeWidth={2} className="h-4 w-4" />
            Build an activity
          </Link>
        </div>
      </div>

      <section aria-label="Platform numbers" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading && !data
          ? [1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl border border-shell-border bg-shell-surface p-5">
                <Skeleton className="h-3.5 w-24 bg-shell-ink/10" />
                <Skeleton className="mt-4 h-8 w-16 bg-shell-ink/10" />
                <Skeleton className="mt-3 h-3 w-28 bg-shell-ink/10" />
              </div>
            ))
          : stats.map((s) => <StatCard key={s.label} stat={s} />)}
      </section>

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <PendingTaskPanel />
        </div>
        <MockTestsPanel />
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentActivityPanel activities={data?.recentActivities || []} isLoading={isLoading && !data} />
        </div>
        <nav aria-labelledby="shortcuts-heading" className="flex flex-col overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
          <h2 id="shortcuts-heading" className="border-b border-shell-border px-5 py-4 text-[0.9375rem] font-semibold text-shell-ink">Shortcuts</h2>
          <ul className="px-2 py-2">
            {SHORTCUTS.map(({ label, hint, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-shell-subtle focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-shell-subtle text-shell-secondary transition-colors group-hover:bg-shell-accent group-hover:text-primary">
                    <Icon strokeWidth={1.75} className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-shell-ink">{label}</span>
                    <span className="block truncate text-xs text-shell-muted">{hint}</span>
                  </span>
                  <ChevronRight strokeWidth={1.75} className="h-4 w-4 shrink-0 text-shell-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
};
