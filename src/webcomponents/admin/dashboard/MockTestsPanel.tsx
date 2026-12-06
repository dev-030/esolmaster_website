"use client";

import Link from "next/link";
import { ChevronRight, ClipboardCheck, Plus } from "@/webcomponents/ui/icons";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetMockTests } from "@/api/mock-test/query";
import type { MockLevel, MockStatus } from "@/api/mock-test/api";

const LEVEL: Record<MockLevel, string> = {
  ENTRY1: "Entry 1",
  ENTRY2: "Entry 2",
  ENTRY3: "Entry 3",
  LEVEL1: "Level 1",
  LEVEL2: "Level 2",
};

const STATUS: Record<MockStatus, { label: string; dot: string }> = {
  PUBLISHED: { label: "Published", dot: "bg-emerald-500" },
  DRAFT: { label: "Draft", dot: "bg-amber-500" },
  ARCHIVED: { label: "Archived", dot: "bg-shell-muted" },
};

const SHOWN = 4;

export const MockTestsPanel = () => {
  const { data: mocks = [], isLoading } = useGetMockTests();
  const published = mocks.filter((m) => m.status === "PUBLISHED").length;
  const drafts = mocks.filter((m) => m.status === "DRAFT").length;
  const latest = [...mocks]
    .filter((m) => m.status !== "ARCHIVED")
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .slice(0, SHOWN);

  return (
    <section aria-labelledby="mocks-heading" className="flex h-full flex-col overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
      <div className="flex items-center gap-2.5 border-b border-shell-border px-5 py-4">
        <ClipboardCheck strokeWidth={1.5} className="h-[18px] w-[18px] text-shell-muted" />
        <h2 id="mocks-heading" className="text-[0.9375rem] font-medium text-shell-ink">Mock tests</h2>
        {!isLoading && (
          <span className="ml-auto text-xs text-shell-muted">
            {published} published, {drafts} {drafts === 1 ? "draft" : "drafts"}
          </span>
        )}
      </div>

      <div className="flex min-h-[220px] flex-1 flex-col px-2 py-2">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2 px-3 py-3">
              <Skeleton className="h-4 w-44 bg-shell-ink/10" />
              <Skeleton className="h-3 w-24 bg-shell-ink/10" />
            </div>
          ))
        ) : latest.length === 0 ? (
          <div className="my-auto flex flex-col items-center px-3 py-10 text-center">
            <p className="text-sm font-semibold text-shell-ink">No mock tests yet</p>
            <p className="mt-1 max-w-[16rem] text-ui text-shell-muted">Build a full exam with listening, reading, writing and speaking.</p>
            <Link href="/mock-tests?mockId=new" className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary px-3 text-ui font-medium text-white hover:bg-primary-hover sm:h-8 transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none">
              <Plus strokeWidth={2} className="h-4 w-4" />
              New mock test
            </Link>
          </div>
        ) : (
          <ul>
            {latest.map((mock) => {
              const status = STATUS[mock.status];
              return (
                <li key={mock.id}>
                  <Link
                    href={`/mock-tests?mockId=${mock.id}`}
                    className="group flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-shell-subtle focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-ui font-semibold text-shell-ink">{mock.title}</span>
                      <span className="mt-0.5 flex items-center gap-2 text-xs text-shell-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                        <span>{LEVEL[mock.entryType]}</span>
                        <span>{mock.durationMinutes} min</span>
                      </span>
                    </span>
                    <ChevronRight strokeWidth={1.5} className="h-4 w-4 shrink-0 text-shell-muted transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {mocks.length > 0 && (
        <Link href="/mock-tests" className="border-t border-shell-border px-5 py-3 text-ui font-medium text-primary transition-colors hover:bg-shell-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
          See all mock tests
        </Link>
      )}
    </section>
  );
};
