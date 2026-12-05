/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { type ReactNode, useState } from "react";

export const WritingFeedback = ({
  text,
  detail,
  feedback,
  autoReveal = [],
  className,
}: {
  text: string;
  detail: any;
  feedback?: string | null;
  /** Mistake texts whose correction should show straight away (a re-check). */
  autoReveal?: string[];
  className?: string;
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const mistakes: any[] = Array.isArray(detail?.mistakes) ? detail.mistakes : [];

  // Place each mistake once, in text order, skipping overlaps.
  const claimed: { start: number; end: number; index: number }[] = [];
  mistakes.forEach((mistake, index) => {
    const needle = String(mistake?.text ?? "");
    if (!needle) return;
    let at = text.indexOf(needle);
    while (
      at >= 0 &&
      claimed.some((range) => at < range.end && at + needle.length > range.start)
    ) {
      at = text.indexOf(needle, at + 1);
    }
    if (at >= 0) claimed.push({ start: at, end: at + needle.length, index });
  });
  claimed.sort((a, b) => a.start - b.start);

  const pieces: ReactNode[] = [];
  let cursor = 0;
  claimed.forEach((range, position) => {
    if (range.start > cursor) {
      pieces.push(<span key={`t${position}`}>{text.slice(cursor, range.start)}</span>);
    }
    const mistake = mistakes[range.index];
    const isSelected = selected === range.index;
    pieces.push(
      <button
        key={`m${position}`}
        type="button"
        onClick={() => setSelected(isSelected ? null : range.index)}
        className={`mx-0.5 inline-flex items-baseline gap-0.5 rounded px-0.5 underline decoration-2 underline-offset-2 ${
          isSelected
            ? "bg-shell-accent decoration-primary"
            : "decoration-rose-400 hover:bg-shell-subtle"
        }`}
      >
        <span>{text.slice(range.start, range.end)}</span>
        <sup className="font-figure text-[10px] font-bold text-shell-muted">
          {String(mistake?.code ?? "")}
        </sup>
      </button>,
    );
    cursor = range.end;
  });
  if (cursor < text.length) pieces.push(<span key="tail">{text.slice(cursor)}</span>);

  const current = selected != null ? mistakes[selected] : null;

  const rawFeedback = String(feedback ?? "");
  const nextAt = rawFeedback.indexOf("Next steps:");
  const wellDone = (nextAt >= 0 ? rawFeedback.slice(0, nextAt) : rawFeedback)
    .replace(/^Well done:\s*/i, "")
    .trim();
  const nextSteps = nextAt >= 0
    ? rawFeedback.slice(nextAt + "Next steps:".length).trim()
    : "";
  const criteria: any[] = Array.isArray(detail?.criteria) ? detail.criteria : [];

  // TODO(teacher view): surface safeguarding flag (detail.safeguarding).

  return (
    <div className={`mt-2 space-y-3 px-3 pb-3 ${className ?? ""}`}>
      <div className="whitespace-pre-wrap rounded-xl border border-shell-border bg-shell-subtle p-4 text-sm leading-7 text-shell-ink">
        {pieces.length ? pieces : text}
      </div>

      {current && (
        <div className="rounded-xl border border-shell-border bg-shell-subtle p-3 text-sm">
          <p className="flex items-center gap-2 text-xs font-bold text-shell-secondary">
            <span className="font-figure rounded bg-shell-surface px-1.5 py-0.5 text-shell-ink">
              {current.code}
            </span>
            {current.hint || "Look at the underlined part."}
          </p>
          {revealed[selected!] || autoReveal.includes(String(current.text ?? "")) ? (
            <p className="mt-2 text-shell-ink">
              <span className="font-semibold">Correction: </span>
              {current.correction}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setRevealed((open) => ({ ...open, [selected!]: true }))}
              className="mt-2 rounded-lg border border-shell-border bg-shell-surface px-3 py-1.5 text-xs font-semibold text-shell-ink hover:bg-shell-accent"
            >
              Show me
            </button>
          )}
        </div>
      )}

      {criteria.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-shell-muted">
            Criteria
          </p>
          <ul className="mt-2 space-y-2">
            {criteria.map((criterion) => (
              <li
                key={criterion.code}
                className="rounded-lg border border-shell-border px-3 py-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm text-shell-ink">{criterion.wording}</p>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${
                      criterion.met
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                    }`}
                  >
                    {criterion.met ? "Met" : "Not yet"}
                  </span>
                </div>
                {criterion.evidence && (
                  <p className="mt-1 border-l-2 border-shell-border pl-2 text-xs italic text-shell-muted">
                    “{criterion.evidence}”
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(wellDone || nextSteps) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {wellDone && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
              <p className="text-xs font-bold uppercase tracking-wide">Well done</p>
              <p className="mt-1">{wellDone}</p>
            </div>
          )}
          {nextSteps && (
            <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-200">
              <p className="text-xs font-bold uppercase tracking-wide">Next steps</p>
              <p className="mt-1">{nextSteps}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

