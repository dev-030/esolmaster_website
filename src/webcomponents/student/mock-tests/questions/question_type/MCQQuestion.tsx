"use client";

import { MCQConfig } from "@/types/question";
import { cn } from "@/lib/utils";
import { QuestionComponentProps } from "@/types/attempt";
import { isImageOption } from "./isImageOption";

const TRUE_FALSE_LABELS: Record<string, string> = { TRUE: "True", FALSE: "False", "NOT GIVEN": "Not given" };

export const MCQQuestion = ({
  question,
  userAnswer,
  setAnswer,
  submitted,
}: QuestionComponentProps<MCQConfig>) => {
  const config = question.config as MCQConfig & { choose?: number; correctIndexes?: number[] };
  // Learners see "choose" (the count); previews still hold the answer key itself.
  const choose = config.choose ?? (config.correctIndexes && config.correctIndexes.length > 1 ? config.correctIndexes.length : 1);
  const picked: string[] = choose > 1 ? (Array.isArray(userAnswer) ? userAnswer : []) : [];
  const pick = (option: string) => {
    if (choose === 1) return setAnswer(option);
    if (picked.includes(option)) return setAnswer(picked.filter((item) => item !== option));
    // Keep the most recent picks once the limit is reached.
    setAnswer([...picked, option].slice(-choose));
  };

  return (
    <div className="space-y-5">
      <div
        className="text-base font-semibold leading-relaxed text-shell-ink prose prose-slate max-w-none prose-p:my-0 break-words"
        dangerouslySetInnerHTML={{
          __html: (question.config.question || "").replace(/&nbsp;/g, " "),
        }}
      />

      {choose > 1 && (
        <p className="text-sm font-semibold text-primary">Choose {choose} answers</p>
      )}

      <div className="grid gap-2.5">
        {question.config.options.map((option, index) => {
          const isSelected = choose > 1 ? picked.includes(option) : userAnswer === option;
          const letter = String.fromCharCode(65 + index);
          const cleanOption =
            typeof option === "string"
              ? option.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()
              : option;

          return (
            <button
              // Index too: two options can share text (e.g. blank ones in a builder preview).
              key={`${index}-${option}`}
              type="button"
              onClick={() => !submitted && pick(option)}
              aria-pressed={isSelected}
              disabled={submitted}
              className={cn(
                "w-full text-left px-4 py-3.5 rounded-xl border flex items-center gap-3.5 transition-all cursor-pointer shadow-2xs",
                !submitted &&
                  !isSelected &&
                  "border-shell-border bg-shell-surface hover:border-primary/40 hover:bg-primary/10 text-shell-secondary",
                isSelected &&
                  !submitted &&
                  "border-primary bg-primary/10 text-shell-ink font-semibold ring-1 ring-primary/25 shadow-xs",
              )}
            >
              <span
                className={cn(
                  "w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 border transition-colors",
                  isSelected
                    ? "bg-primary text-white border-primary"
                    : "bg-shell-subtle text-shell-secondary border-shell-border",
                )}
              >
                {letter}
              </span>
              {isImageOption(option) ? (
                <img src={String(option).trim()} alt={`Option ${letter}`} className="max-h-32 max-w-[60%] rounded-lg object-contain" />
              ) : (
                <span className="flex-1 text-sm font-medium leading-normal">
                  {question.type === "TRUE_FALSE" ? TRUE_FALSE_LABELS[String(option)] ?? cleanOption : cleanOption}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};