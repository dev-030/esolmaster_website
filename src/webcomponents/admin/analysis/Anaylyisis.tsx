'use client';
import { toast } from "sonner";
import { SectionHeading } from "@/webcomponents/reusable";
import { CalendarCheck, GraduationCap, School, UsersRound } from "@/webcomponents/ui/icons";
import { Download, Loader2 } from "lucide-react";
import { StatCard, StatCardItem } from "./StatCard";
import { EngagementChartCard } from "./EngagementCard";
import { PopularTasksCard } from "./PopulerTask";
import { useExportAdminReportMutation, useGetAdminPlatformAnalyticsQuery } from "@/api/admin";
import { Skeleton } from "@/components/ui/skeleton";
import { adminBtnSecondary, adminCard, adminChip, downloadBlob } from "../ui";

const ICONS = [UsersRound, School, GraduationCap];

export const Analysis = () => {
  const { data, isLoading } = useGetAdminPlatformAnalyticsQuery();
  const { mutate: exportReport, isPending: exporting } = useExportAdminReportMutation();

  // Only real numbers from the server; nothing is filled in when a value is missing.
  const statCards: StatCard[] = (data?.statCards ?? []).map(
    (card: { title: string; value: number; change: number }, i: number) => ({
      title: card.title,
      value: card.value ?? 0,
      change: card.change ?? 0,
      icon: ICONS[i] ?? UsersRound,
    })
  );

  const exportData = () =>
    exportReport("platform_engagement", {
      onSuccess: (blob) => downloadBlob(blob, "platform-engagement.csv"),
      onError: () => toast.error("Couldn't export the data. Try again."),
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading heading="Analytics" subheading="How learners and teachers use the platform" />
        <div className="flex items-center gap-2">
          {data?.range?.label && (
            <span className={adminChip}>
              <CalendarCheck aria-hidden="true" className="h-3.5 w-3.5" />
              {data.range.label}
            </span>
          )}
          <button type="button" onClick={exportData} disabled={exporting} className={adminBtnSecondary}>
            {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download strokeWidth={1.75} className="h-4 w-4 text-shell-muted" />}
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading
          ? [0, 1, 2].map((i) => (
              <div key={i} className={`${adminCard} p-5`}>
                <Skeleton className="h-3.5 w-24 bg-shell-ink/10" />
                <Skeleton className="mt-4 h-8 w-16 bg-shell-ink/10" />
                <Skeleton className="mt-3 h-3 w-28 bg-shell-ink/10" />
              </div>
            ))
          : statCards.map((card) => <StatCardItem key={card.title} card={card} />)}
      </div>

      <EngagementChartCard engagementData={data?.engagementData ?? []} />
      <PopularTasksCard popularTasksData={data?.popularTasksData ?? []} />
    </div>
  );
};
