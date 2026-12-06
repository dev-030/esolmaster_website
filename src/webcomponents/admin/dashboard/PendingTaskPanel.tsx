"use client";

import { useState } from "react";
import { PendingTaskCard } from "./PendingTaskCard";
import { Pagination } from "@/webcomponents/reusable";
import { useApproveTaskMutation, useGetTasks, useRejectTaskMutation } from "@/api/task";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { CircleCheck, Inbox } from "@/webcomponents/ui/icons";

const PAGE_SIZE = 4;

export const PendingTaskPanel = () => {
  const [page, setPage] = useState(1);

  const { data: tasksData, isLoading } = useGetTasks({
    page: page,
    limit: PAGE_SIZE,
    status: "PENDING_APPROVAL",
  });
  const { mutateAsync: approveTask } = useApproveTaskMutation();
  const { mutateAsync: rejectTask } = useRejectTaskMutation();

  const handleApprove = async (id: string) => {
    await approveTask(id, {
      onSuccess: () => {
        toast.success("Activity approved");
      }
    });
  };

  const handleReject = async (id: string) => {
    await rejectTask(id, {
      onSuccess: () => {
        toast.success("Activity rejected");
      }
    });
  };

  const total = tasksData?.meta?.total ?? 0;

  return (
    <section aria-labelledby="pending-heading" className="flex h-full flex-col overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
      <div className="flex items-center gap-2.5 border-b border-shell-border px-5 py-4">
        <Inbox strokeWidth={1.5} className="h-[18px] w-[18px] text-shell-muted" />
        <h2 id="pending-heading" className="text-[0.9375rem] font-medium text-shell-ink">Waiting for approval</h2>
        {!isLoading && (
          <span className={`rounded-full px-2 py-0.5 text-overline font-semibold tabular-nums ${total > 0 ? "bg-amber-500/15 text-amber-800 dark:text-amber-300" : "bg-shell-subtle text-shell-secondary"}`}>{total}</span>
        )}
        <span className="ml-auto text-xs text-shell-muted">Newest first</span>
      </div>

      <div className="flex min-h-[220px] flex-1 flex-col px-5">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 border-b border-shell-border py-4 last:border-0">
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-48 bg-shell-ink/10" />
                <Skeleton className="h-3 w-56 bg-shell-ink/10" />
              </div>
              <Skeleton className="h-9 w-40 rounded-lg bg-shell-ink/10" />
            </div>
          ))
        ) : tasksData?.data?.length === 0 ? (
          <div className="my-auto flex flex-col items-center py-12 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
              <CircleCheck strokeWidth={1.5} className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-shell-ink">No activities to approve</p>
            <p className="mt-1 max-w-xs text-ui text-shell-muted">When a teacher submits an activity, you can approve or reject it here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-shell-border">
            {tasksData?.data?.map((task) => (
              <PendingTaskCard key={task.id} task={task} onApprove={handleApprove} onReject={handleReject} />
            ))}
          </ul>
        )}
      </div>

      {total > PAGE_SIZE && (
        <div className="border-t border-shell-border px-5 py-1">
          <Pagination page={page} totalItems={total} pageSize={PAGE_SIZE} onPageChange={setPage} className="border-t-0 bg-shell-surface px-0" />
        </div>
      )}
    </section>
  );
};
