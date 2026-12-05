"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuestionComponentProps, WordBoxMatchConfig } from "@/types/attempt";

type StudentSentence = {
  key: string;
  text: string;
};

const normalizeSentences = (
  sentences: Array<string | { id?: string; text: string }> | undefined,
): StudentSentence[] => {
  if (!Array.isArray(sentences)) return [];

  return sentences
    .map((sentence, index) => {
      if (typeof sentence === "string") {
        return {
          key: String(index),
          text: sentence,
        };
      }

      return {
        key: sentence.id ?? String(index),
        text: sentence.text,
      };
    })
    .filter((sentence) => sentence.text?.trim().length > 0);
};

export const WordBoxMatchQuestion = ({
  question,
  userAnswer,
  setAnswer,
  submitted,
}: QuestionComponentProps<WordBoxMatchConfig>) => {
  const words = Array.isArray(question.config.words)
    ? question.config.words.filter((word) => word?.trim().length > 0)
    : [];

  const sentences = normalizeSentences(question.config.sentences);
  const selectedAnswers: string[] = Array.isArray(userAnswer) ? userAnswer : [];

  const updateAnswer = (sentenceIndex: number, word: string) => {
    if (submitted) return;

    const nextAnswers = Array.from({ length: sentences.length }, (_, index) => {
      return selectedAnswers[index] ?? "";
    });

    nextAnswers[sentenceIndex] = word;
    setAnswer(nextAnswers);
  };

  return (
    <div className="space-y-6">
      {/* Question Prompt */}
      {question.config.question && (
        <div 
          className="text-base font-semibold leading-relaxed text-shell-ink prose prose-slate max-w-none prose-p:my-0 break-words"
          dangerouslySetInnerHTML={{ __html: (question.config.question).replace(/&nbsp;/g, ' ') }}
        />
      )}

      {/* Official Exam Word Box Frame */}
      {words.length > 0 && (
        <div className="border border-primary/20 bg-primary/10 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-primary mb-3 pb-1.5 border-b border-primary/10 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              📦 <span className="text-shell-ink">Word Box Options</span>
            </span>
            <span className="text-[10px] text-shell-muted font-normal">Match items using options below</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {words.map((word, wIdx) => {
              const letter = String.fromCharCode(65 + wIdx);
              return (
                <div 
                  key={`${word}-${wIdx}`} 
                  className="flex items-center gap-2.5 p-2 rounded-lg bg-shell-surface border border-shell-border shadow-2xs"
                >
                  <span className="w-6 h-6 rounded bg-primary/5 border border-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                    {letter}
                  </span>
                  <span className="text-xs font-semibold text-shell-secondary select-none">{word}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Matching Items (Exam Rows with Dotted Leaders) */}
      <div className="space-y-3 pt-1">
        {sentences.map((sentence, index) => {
          const value = selectedAnswers[index] ?? "";
          const selectedIdx = words.findIndex((w) => w === value);
          const selectedLetter = selectedIdx >= 0 ? String.fromCharCode(65 + selectedIdx) : null;

          return (
            <div
              key={sentence.key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-shell-surface border border-shell-border rounded-xl hover:border-primary/30 transition-all shadow-2xs"
            >
              {/* Item Label & Dotted Leader */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <span className="text-sm font-bold text-shell-ink whitespace-nowrap">
                  {sentence.text}
                </span>
                <div className="hidden sm:block flex-1 border-b-2 border-dotted border-shell-border mx-2" />
              </div>

              {/* Selection Dropdown */}
              <div className="w-full sm:w-64 shrink-0">
                <Select
                  value={value}
                  onValueChange={(selectedWord) => {
                    if (!selectedWord) return;
                    updateAnswer(index, selectedWord);
                  }}
                  disabled={submitted || words.length === 0}
                >
                  <SelectTrigger className="w-full h-9.5 bg-shell-subtle border-shell-border text-xs font-medium focus:ring-primary/20 rounded-lg">
                    <SelectValue placeholder="Select from Word Box...">
                      {value && (
                        <span className="flex items-center gap-1.5 truncate">
                          {selectedLetter && (
                            <span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded text-[11px]">
                              {selectedLetter}
                            </span>
                          )}
                          <span className="truncate text-shell-ink font-semibold">{value}</span>
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {words.map((word, wIdx) => {
                      const letter = String.fromCharCode(65 + wIdx);
                      return (
                        <SelectItem key={`${word}-${wIdx}`} value={word} className="text-xs">
                          <span className="font-bold text-shell-ink mr-2">{letter}.</span> {word}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
