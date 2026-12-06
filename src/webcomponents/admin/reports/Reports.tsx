"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "@/webcomponents/reusable";
import { useExportAdminReportMutation } from "@/api/admin";
import { adminBtnSecondary, adminCard, adminCardHeader, adminCardTitle, downloadBlob } from "../ui";

// Each report is a live CSV export from the server (GET /admin/reports/export?type=…).
const REPORTS = [
  { type: "user_activity", title: "Users", description: "Every user with their role, status and join date." },
  { type: "teacher_performance", title: "Teacher performance", description: "Learners, activities created and average score for each teacher." },
  { type: "learner_progress", title: "Learner progress", description: "Average learner score by month." },
  { type: "task_log", title: "Activity log", description: "Every activity with its type, status, author and date created." },
  { type: "platform_engagement", title: "Engagement", description: "Active users over the last 30 days, day by day." },
  { type: "revenue_subscriptions", title: "Revenue and subscriptions", description: "Every subscription with its plan, billing status and price." },
];

export const Report = () => {
  const { mutate: exportReport } = useExportAdminReportMutation();
  const [downloading, setDownloading] = useState<string | null>(null);

  const download = (type: string) => {
    setDownloading(type);
    exportReport(type, {
      onSuccess: (blob) => downloadBlob(blob, `${type}.csv`),
      onError: () => toast.error("Couldn't create the report. Try again."),
      onSettled: () => setDownloading(null),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading heading="Reports" subheading="Download platform data as CSV files for Excel or Google Sheets" />

      <section className={adminCard}>
        <div className={adminCardHeader}>
          <h2 className={adminCardTitle}>Reports</h2>
          <span className="text-xs text-shell-muted">{REPORTS.length} reports</span>
        </div>
        <ul className="divide-y divide-shell-border">
          {REPORTS.map((report) => (
            <li key={report.type} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-shell-ink">{report.title}</p>
                <p className="mt-0.5 text-sm text-shell-muted">{report.description}</p>
              </div>
              <button
                type="button"
                onClick={() => download(report.type)}
                disabled={downloading === report.type}
                aria-label={`Download ${report.title} CSV`}
                className={adminBtnSecondary}
              >
                {downloading === report.type ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download strokeWidth={1.75} className="h-4 w-4 text-shell-muted" />
                )}
                Download
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
