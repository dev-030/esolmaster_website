/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import type { ReactNode } from "react";
import { QuestionComponentProps } from "@/types/attempt";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

// Underscores or [gap] only: an ellipsis in a normal question is not a gap.
const GAP_PATTERN = /(?:_{2,}|\[(?:blank|gap)\])/i;

const gapCountOf = (text: string) =>
  (text.match(new RegExp(GAP_PATTERN.source, "gi")) ?? []).length;

const plainText = (value: unknown) =>
  String(value ?? "")
    // Rich-text questions keep each line in its own <p>, so lines (and table rows) survive.
    .replace(/<br\s*\/?>|<\/(?:p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]*>?/gm, "")
    .replace(/&nbsp;/g, " ")
    .trim();

type Segment = { text: string; gapIndices: number[] };
type Block =
  | { kind: "text"; segment: Segment }
  | { kind: "table"; rows: Segment[][] };

const buildBlocks = (plain: string) => {
  let counter = 0;
  const nextGapIndex = () => counter++;

  const annotate = (text: string): Segment => {
    const gapIndices: number[] = [];
    const pattern = new RegExp(GAP_PATTERN.source, "gi");
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      gapIndices.push(nextGapIndex());
    }
    return { text, gapIndices };
  };

  const blocks: Block[] = [];
  let table: Segment[][] | null = null;
  const flushTable = () => {
    if (table) {
      blocks.push({ kind: "table", rows: table });
      table = null;
    }
  };

  for (const rawLine of plain.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.includes("|")) {
      const cells = line.split("|").map((cell) => annotate(cell.trim()));
      if (!table) table = [];
      table.push(cells);
    } else {
      flushTable();
      blocks.push({ kind: "text", segment: annotate(line) });
    }
  }
  flushTable();

  return { blocks, totalGaps: counter };
};

const GapInput = ({
  index,
  value,
  onChange,
  submitted,
}: {
  index: number;
  value: string;
  onChange: (index: number, value: string) => void;
  submitted?: boolean;
}) => (
  <input
    value={value}
    onChange={(event) => !submitted && onChange(index, event.target.value)}
    disabled={submitted}
    aria-label={`Your answer for gap ${index + 1}`}
    size={Math.max(8, value.length + 2)}
    className="mx-1 rounded-t border-0 border-b-2 border-shell-muted bg-primary/5 px-2 py-0.5 text-center font-semibold text-primary outline-none focus:border-primary"
  />
);

const SegmentText = ({
  segment,
  valueFor,
  onChange,
  submitted,
}: {
  segment: Segment;
  valueFor: (index: number) => string;
  onChange: (index: number, value: string) => void;
  submitted?: boolean;
}) => {
  const nodes: ReactNode[] = [];
  const pattern = new RegExp(GAP_PATTERN.source, "gi");
  let last = 0;
  let gap = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(segment.text))) {
    const before = segment.text.slice(last, match.index);
    if (before) nodes.push(<span key={`text-${last}`}>{before}</span>);
    const gapIndex = segment.gapIndices[gap] ?? gap;
    nodes.push(
      <GapInput
        key={`gap-${gapIndex}`}
        index={gapIndex}
        value={valueFor(gapIndex)}
        onChange={onChange}
        submitted={submitted}
      />,
    );
    last = match.index + match[0].length;
    gap += 1;
  }

  const after = segment.text.slice(last);
  if (after) nodes.push(<span key={`text-end-${last}`}>{after}</span>);

  return <>{nodes}</>;
};

export const TextInputQuestion = ({
  question,
  userAnswer,
  setAnswer,
  submitted,
}: QuestionComponentProps<any>) => {
  const plain = plainText(question.config?.question);
  const { blocks, totalGaps } = buildBlocks(plain);
  const hasTable = blocks.some((block) => block.kind === "table");
  const multipleGaps = totalGaps >= 2;

  const arrayValue = Array.isArray(userAnswer) ? userAnswer : [];
  const singleValue =
    typeof userAnswer === "string"
      ? userAnswer
      : Array.isArray(userAnswer)
        ? String(userAnswer[0] ?? "")
        : "";

  const valueFor = (index: number) =>
    multipleGaps ? String(arrayValue[index] ?? "") : singleValue;

  const setGapValue = (index: number, value: string) => {
    if (multipleGaps) {
      const next = Array.from({ length: totalGaps }, (_, itemIndex) =>
        String(arrayValue[itemIndex] ?? ""),
      );
      next[index] = value;
      setAnswer(next);
      return;
    }
    setAnswer(value);
  };

  // Keep the existing single-gap and no-gap layouts when there is no table.
  if (!hasTable && totalGaps === 1) {
    const gap = plain.match(GAP_PATTERN);
    if (gap && gap.index != null) {
      return (
        <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 text-base font-medium leading-loose text-foreground">
          <span>{plain.slice(0, gap.index)}</span>
          <GapInput index={0} value={singleValue} onChange={setGapValue} submitted={submitted} />
          <span>{plain.slice(gap.index + gap[0].length)}</span>
        </p>
      );
    }
  }

  if (!hasTable && totalGaps === 0) {
    return (
      <div className="space-y-4">
        <div
          className="text-base font-medium leading-relaxed text-foreground prose prose-slate max-w-none prose-p:my-0 break-words"
          dangerouslySetInnerHTML={{ __html: (question.config?.question || "").replace(/&nbsp;/g, " ") }}
        />
        <div className="relative">
          <Input
            value={singleValue}
            onChange={(event) => !submitted && setAnswer(event.target.value)}
            disabled={submitted}
            placeholder="Type your answer here…"
            className={cn("pr-10 transition-colors")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 text-base font-medium leading-loose text-foreground">
      {blocks.map((block, blockIndex) => {
        if (block.kind === "text") {
          if (!block.segment.text) return <div key={`blank-${blockIndex}`} className="h-2" />;
          return (
            <p key={`text-${blockIndex}`}>
              <SegmentText
                segment={block.segment}
                valueFor={valueFor}
                onChange={setGapValue}
                submitted={submitted}
              />
            </p>
          );
        }

        return (
          <div key={`table-${blockIndex}`} className="overflow-x-auto">
            <table
              className="w-full border-collapse text-left text-sm"
              style={{ borderColor: "var(--shell-border)" }}
            >
              <tbody>
                {block.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, cellIndex) => {
                      const Cell = rowIndex === 0 ? "th" : "td";
                      return (
                        <Cell
                          key={cellIndex}
                          className={cn(
                            "border px-3 py-2 align-top",
                            rowIndex === 0 ? "font-semibold" : "font-normal",
                          )}
                          style={{
                            borderColor: "var(--shell-border)",
                            backgroundColor:
                              rowIndex === 0 ? "var(--shell-subtle)" : undefined,
                          }}
                        >
                          <SegmentText
                            segment={cell}
                            valueFor={valueFor}
                            onChange={setGapValue}
                            submitted={submitted}
                          />
                        </Cell>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
};
