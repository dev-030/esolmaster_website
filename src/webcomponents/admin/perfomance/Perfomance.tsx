"use client";
import { toast } from "sonner";
import { Download, Loader2 } from "lucide-react";
import { SectionHeading } from "@/webcomponents/reusable";
import { CalendarCheck } from "@/webcomponents/ui/icons";
import { TeacherActivityCard } from "./TeacherActivity";
import { LearnerProgressCard } from "./LearnerProgressCard";
import { TopTeachersTable } from "./TopTeacherTable";
import { useExportAdminPerformanceMutation, useGetAdminPerformanceQuery } from "@/api/admin";
import { adminBtnSecondary, adminChip, downloadBlob } from "../ui";

export const Performance = () => {
  const { data } = useGetAdminPerformanceQuery();
  const { mutate: exportPerformance, isPending } = useExportAdminPerformanceMutation();

  const handleExport = () =>
    exportPerformance(undefined, {
      onSuccess: (blob) => downloadBlob(blob, "performance-data.csv"),
      onError: () => toast.error("Couldn't export the data. Try again."),
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading heading="Performance" subheading="What teachers set and how their learners score" />
        <div className="flex items-center gap-2">
          {data?.range?.label && (
            <span className={adminChip}>
              <CalendarCheck aria-hidden="true" className="h-3.5 w-3.5" />
              {data.range.label}
            </span>
          )}
          <button type="button" onClick={handleExport} disabled={isPending} className={adminBtnSecondary}>
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download strokeWidth={1.75} className="h-4 w-4 text-shell-muted" />}
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeacherActivityCard weeklyActivityData={data?.weeklyActivityData ?? []} />
        <LearnerProgressCard learnerProgressData={data?.learnerProgressData ?? []} />
      </div>

      <TopTeachersTable topTeachers={data?.topTeachers ?? []} />
    </div>
  );
};
