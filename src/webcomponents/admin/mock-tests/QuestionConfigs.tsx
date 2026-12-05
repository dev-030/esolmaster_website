/* eslint-disable @typescript-eslint/no-explicit-any -- copied from the activity builder with its old loose types */
import React, { useState, useEffect, useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PlusCircle, Trash2, CheckCircle2, Circle, GripVertical } from "lucide-react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { isImageOption } from "@/webcomponents/student/mock-tests/questions/question_type/isImageOption";

interface ConfigProps {
  config: any;
  onChange: (newConfig: any) => void;
  questionText?: string;
}

// 1. MCQ
export function MCQConfigUI({ config, onChange }: ConfigProps) {
  const [items, setItems] = useState<{ id: string; text: string }[]>(() => {
    if (config?.options && Array.isArray(config.options)) {
      return config.options.map((opt: any) => ({ 
        id: Math.random().toString(36).substring(7), 
        text: typeof opt === 'string' ? opt : (opt?.text || "")
      }));
    }
    return [
      { id: "1", text: "" },
      { id: "2", text: "" },
      { id: "3", text: "" },
    ];
  });
  const [correctIndex, setCorrectIndex] = useState<number>(config?.correctIndex ?? 0);
  // "Choose 2 answers": more than one option is correct and the learner must pick them all.
  const [multi, setMulti] = useState<number[] | null>(
    Array.isArray(config?.correctIndexes) && config.correctIndexes.length > 1 ? config.correctIndexes : null,
  );

  useEffect(() => {
    const correctIndexes = multi && multi.length > 1 ? [...multi].sort((a, b) => a - b) : undefined;
    onChange({ options: items.map(i => i.text), correctIndex: correctIndexes?.[0] ?? correctIndex, correctIndexes });
  }, [items, correctIndex, multi]);

  const updateOption = (id: string, text: string) => setItems(prev => prev.map(o => o.id === id ? { ...o, text } : o));
  const setCorrect = (index: number) =>
    multi
      ? setMulti(multi.includes(index) ? multi.filter((i) => i !== index) : [...multi, index])
      : setCorrectIndex(index);
  const addOption = () => setItems(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "" }]);
  const removeOption = (index: number) => {
    if (items.length <= 2) return;
    setItems(prev => prev.filter((_, i) => i !== index));
    if (multi) setMulti(multi.filter((i) => i !== index).map((i) => (i > index ? i - 1 : i)));
    if (correctIndex === index) setCorrectIndex(0);
    else if (correctIndex > index) setCorrectIndex(correctIndex - 1);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-shell-secondary">
          Multiple Choice Options (Select the green circle for the correct answer)
        </Label>
        <label className="flex items-center gap-1.5 text-xs font-medium text-shell-secondary">
          <input
            type="checkbox"
            className="h-3.5 w-3.5 accent-primary"
            checked={Boolean(multi)}
            onChange={(e) => setMulti(e.target.checked ? [correctIndex] : null)}
          />
          More than one correct answer
        </label>
      </div>
      <div className="space-y-2">
        {items.map((opt, index) => {
          const letter = String.fromCharCode(65 + index);
          const isCorrect = multi ? multi.includes(index) : correctIndex === index;
          return (
            <div key={opt.id} className="flex items-center gap-2">
              <button 
                type="button" 
                onClick={() => setCorrect(index)} 
                title={isCorrect ? "Correct Answer" : "Mark as Correct"}
                className="shrink-0 transition-colors cursor-pointer"
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Circle className="w-5 h-5 text-shell-muted/60 hover:text-emerald-500" />
                )}
              </button>
              <span className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 border ${isCorrect ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-300' : 'bg-shell-subtle text-shell-secondary border-shell-border'}`}>
                {letter}
              </span>
              {isImageOption(opt.text) && (
                <img src={opt.text.trim()} alt={`Option ${letter}`} className="h-9 w-9 shrink-0 rounded border border-shell-border object-cover" />
              )}
              <Input 
                className={`h-9 text-xs shadow-none focus-visible:ring-blue-400 ${isCorrect ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100 font-medium' : 'border-shell-border bg-shell-surface'}`}
                placeholder={`Option ${letter} text, or an image link`} 
                value={opt.text} 
                onChange={(e) => updateOption(opt.id, e.target.value)}
              />
              <Button 
                type="button" 
                variant="ghost" 
                size="icon" 
                className="text-shell-muted hover:text-red-500 shrink-0 h-8 w-8" 
                onClick={() => removeOption(index)} 
                disabled={items.length <= 2}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          );
        })}
      </div>
      <Button type="button" variant="outline" size="sm" className="mt-1 text-xs border-shell-border bg-shell-surface hover:bg-shell-subtle" onClick={addOption}>
        <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Add Option ({String.fromCharCode(65 + items.length)})
      </Button>
      {multi && (
        <p className="text-xs text-shell-muted">
          Learners must choose {multi.length} answers and get all of them right for the mark.
        </p>
      )}
    </div>
  );
}

// 2. True / False
export function TrueFalseConfigUI({ config, onChange }: ConfigProps) {
  // Entry 3 and above often add "Not given": the text does not say.
  const notGiven = Array.isArray(config?.options) && config.options.includes("NOT GIVEN");
  const options = notGiven ? ["TRUE", "FALSE", "NOT GIVEN"] : ["TRUE", "FALSE"];
  const current = config?.options?.[config?.correctIndex];
  const correctAnswer = options.includes(current) ? current : "TRUE";

  const save = (answer: string, withNotGiven = notGiven) => {
    const next = withNotGiven ? ["TRUE", "FALSE", "NOT GIVEN"] : ["TRUE", "FALSE"];
    const safeAnswer = next.includes(answer) ? answer : "TRUE";
    onChange({ options: next, correctIndex: next.indexOf(safeAnswer) });
  };

  useEffect(() => {
    if (!config?.options) save(correctAnswer);
  }, []);

  const tone: Record<string, string> = {
    TRUE: "bg-emerald-600 hover:bg-emerald-700 text-white",
    FALSE: "bg-rose-600 hover:bg-rose-700 text-white",
    "NOT GIVEN": "bg-slate-700 hover:bg-slate-800 text-white",
  };

  return (
    <div className="space-y-3">
      <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">Correct Answer</Label>
      <div className="flex flex-wrap items-center gap-3">
        {options.map((option) => (
          <Button
            key={option}
            type="button"
            variant={correctAnswer === option ? "default" : "outline"}
            className={`h-8 px-4 text-xs font-medium shadow-none ${correctAnswer === option ? tone[option] : "border-shell-border bg-shell-surface hover:bg-shell-subtle text-shell-secondary"}`}
            onClick={() => save(option)}
          >
            {option === "NOT GIVEN" ? "Not given" : option === "TRUE" ? "True" : "False"}
          </Button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-xs font-medium text-shell-secondary">
        <input type="checkbox" className="h-3.5 w-3.5 accent-primary" checked={notGiven} onChange={(e) => save(correctAnswer, e.target.checked)} />
        Add a &ldquo;Not given&rdquo; choice (the text does not say)
      </label>
    </div>
  );
}

// 3. Gap Fill
export function GapFillConfigUI({ config, onChange }: ConfigProps) {
  const [items, setItems] = useState<{ id: string; text: string }[]>(() => {
    if (config?.options && Array.isArray(config.options)) {
      return config.options.map((opt: any) => ({ 
        id: Math.random().toString(36).substring(7), 
        text: typeof opt === 'string' ? opt : (opt?.text || "")
      }));
    }
    return [{ id: "1", text: "" }, { id: "2", text: "" }];
  });
  const [correctIndex, setCorrectIndex] = useState<number>(config?.correctIndex ?? 0);

  useEffect(() => {
    onChange({ options: items.map(i => i.text), correctIndex });
  }, [items, correctIndex]);

  const updateOption = (id: string, text: string) => setItems(prev => prev.map(o => o.id === id ? { ...o, text } : o));
  const setCorrect = (index: number) => setCorrectIndex(index);
  const addOption = () => setItems(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "" }]);
  const removeOption = (index: number) => {
    if (items.length <= 2) return;
    setItems(prev => prev.filter((_, i) => i !== index));
    if (correctIndex === index) setCorrectIndex(0);
    else if (correctIndex > index) setCorrectIndex(correctIndex - 1);
  };

  return (
    <div className="space-y-3">
      <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">Gap Options (Dropdown)</Label>
      <p className="text-xs text-shell-muted mb-2">Type <strong className="bg-shell-subtle px-1 rounded text-shell-secondary">__</strong> (two underscores) in the question prompt above to represent the blank. Only ONE blank per question is supported.</p>
      <div className="space-y-2">
        {items.map((opt, index) => (
          <div key={opt.id} className="flex items-center gap-2">
            <button type="button" onClick={() => setCorrect(index)} className="shrink-0 transition-colors">
              {correctIndex === index ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Circle className="w-5 h-5 text-shell-muted/60 hover:text-emerald-400" />}
            </button>
            <Input 
              className={`shadow-none focus-visible:ring-primary/20 ${correctIndex === index ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/30 dark:bg-emerald-500/10' : 'border-shell-border'}`}
              placeholder="Dropdown option..." value={opt.text} onChange={(e) => updateOption(opt.id, e.target.value)}
            />
            <Button type="button" variant="ghost" size="icon" className="text-shell-muted hover:text-red-500 shrink-0" onClick={() => removeOption(index)} disabled={items.length <= 2}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
      </div>
      <Button type="button" variant="outline" size="sm" className="mt-2 text-xs border-shell-border bg-shell-surface hover:bg-shell-subtle text-shell-secondary shadow-none" onClick={addOption}>
        <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Add Option
      </Button>
    </div>
  );
}

// 4. Word Box Match
export function WordBoxMatchConfigUI({ config, onChange }: ConfigProps) {
  const [sentences, setSentences] = useState<{ id: string; text: string; answer: string }[]>(() => {
    if (config?.sentences && Array.isArray(config.sentences)) {
      return config.sentences.map((s: any) => ({
        id: s.id || Math.random().toString(36).substring(7),
        text: s.text || "",
        answer: s.answer || ""
      }));
    }
    return [{ id: "1", text: "", answer: "" }];
  });
  
  const [words, setWords] = useState<{ id: string; word: string }[]>(() => {
    if (config?.words && Array.isArray(config.words)) {
      return config.words.map((w: string) => ({ id: Math.random().toString(36).substring(7), word: w }));
    }
    return [];
  });

  useEffect(() => {
    const outputSentences = sentences.map(s => ({ id: s.id, text: s.text, answer: s.answer }));
    const outputWords = Array.from(new Set([...sentences.map(s => s.answer), ...words.map(w => w.word)])).filter(w => w.trim() !== "");
    onChange({ sentences: outputSentences, words: outputWords });
  }, [sentences, words]);

  const addSentence = () => setSentences(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "", answer: "" }]);
  const removeSentence = (id: string) => {
    if (sentences.length <= 1) return;
    setSentences(prev => prev.filter(s => s.id !== id));
  };
  const updateSentence = (id: string, field: "text" | "answer", value: string) => {
    setSentences(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addWord = () => setWords(prev => [...prev, { id: Math.random().toString(36).substring(7), word: "" }]);
  const removeWord = (id: string) => setWords(prev => prev.filter(w => w.id !== id));
  const updateWord = (id: string, value: string) => setWords(prev => prev.map(w => w.id === id ? { ...w, word: value } : w));

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">Sentences with Blanks</Label>
        <p className="text-xs text-shell-muted mb-2">Type your sentences. Use <strong className="bg-shell-subtle px-1 rounded text-shell-secondary">__</strong> (two underscores) to represent the blank, and specify the correct answer for it.</p>
        <div className="space-y-2 relative">
          <div className="absolute left-3 top-4 bottom-4 w-px bg-shell-border z-0"></div>
          {sentences.map((sentence, index) => (
            <div key={sentence.id} className="flex gap-2 relative z-10 bg-shell-surface p-3 rounded-lg border border-shell-border shadow-none">
              <div className="w-6 h-6 rounded-full bg-shell-subtle border border-shell-border flex items-center justify-center text-xs font-semibold text-shell-muted shrink-0 mt-1">
                {index + 1}
              </div>
              <div className="flex-1 space-y-2">
                <Textarea 
                  className="shadow-none border-shell-border focus-visible:ring-primary/20 min-h-[60px]"
                  placeholder="The quick brown __ jumps over the lazy dog."
                  value={sentence.text} onChange={(e) => updateSentence(sentence.id, "text", e.target.value)}
                />
                <Input 
                  className="shadow-none border-emerald-200 dark:border-emerald-500/30 focus-visible:ring-emerald-500/20 bg-emerald-50/30 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-300"
                  placeholder="Correct Answer (e.g. fox)"
                  value={sentence.answer} onChange={(e) => updateSentence(sentence.id, "answer", e.target.value)}
                />
              </div>
              <Button type="button" variant="ghost" size="icon" className="text-shell-muted hover:text-red-500 shrink-0 mt-1" onClick={() => removeSentence(sentence.id)} disabled={sentences.length <= 1}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 text-xs border-shell-border bg-shell-surface hover:bg-shell-subtle text-shell-secondary shadow-none ml-9" onClick={addSentence}>
          <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Add Sentence
        </Button>
      </div>
      
      <div className="space-y-3 pt-4 border-t border-shell-border">
        <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">Distractor Words (Optional)</Label>
        <p className="text-xs text-shell-muted mb-2">Add extra incorrect words to appear in the word bank to make the task harder.</p>
        <div className="grid grid-cols-2 gap-2">
          {words.map((w) => (
            <div key={w.id} className="flex items-center gap-1">
              <Input 
                className="shadow-none h-8 text-sm border-shell-border focus-visible:ring-primary/20"
                placeholder="Distractor word..." value={w.word} onChange={(e) => updateWord(w.id, e.target.value)}
              />
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-shell-muted hover:text-red-500" onClick={() => removeWord(w.id)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-2 text-xs border-shell-border bg-shell-surface hover:bg-shell-subtle text-shell-secondary shadow-none h-8" onClick={addWord}>
          <PlusCircle className="w-3 h-3 mr-1.5 text-primary" /> Add Distractor
        </Button>
      </div>
    </div>
  );
}

// 5. Matching
const PAIR_THEMES = [
  { stroke: "#3b82f6", bg: "bg-primary text-white", border: "border-primary/30", light: "bg-primary/5 text-primary", ring: "ring-blue-400" },
  { stroke: "#6366f1", bg: "bg-indigo-500 text-white", border: "border-indigo-300", light: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300", ring: "ring-indigo-400" },
  { stroke: "#0d9488", bg: "bg-teal-600 text-white", border: "border-teal-300", light: "bg-teal-50 dark:bg-teal-500/10 text-teal-700 dark:text-teal-300", ring: "ring-teal-400" },
  { stroke: "#f59e0b", bg: "bg-amber-500 text-white", border: "border-amber-300", light: "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300", ring: "ring-amber-400" },
  { stroke: "#8b5cf6", bg: "bg-purple-500 text-white", border: "border-purple-300", light: "bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300", ring: "ring-purple-400" },
  { stroke: "#e11d48", bg: "bg-rose-500 text-white", border: "border-rose-300", light: "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300", ring: "ring-rose-400" },
  { stroke: "#0284c7", bg: "bg-sky-500 text-white", border: "border-sky-300", light: "bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300", ring: "ring-sky-400" },
];

export function MatchingConfigUI({ config, onChange }: ConfigProps) {
  const [leftItems, setLeftItems] = useState<{ id: string; text: string }[]>(() => {
    if (config?.leftItems && Array.isArray(config.leftItems) && config.leftItems.length > 0) {
      return config.leftItems.map((text: string) => ({ id: Math.random().toString(36).substring(7), text }));
    }
    if (config?.pairs && Array.isArray(config.pairs) && config.pairs.length > 0) {
      return config.pairs.map((p: any) => ({ id: Math.random().toString(36).substring(7), text: p.left || "" }));
    }
    return [
      { id: "1", text: "" },
      { id: "2", text: "" },
    ];
  });

  const [rightItems, setRightItems] = useState<{ id: string; text: string }[]>(() => {
    if (config?.rightItems && Array.isArray(config.rightItems) && config.rightItems.length > 0) {
      return config.rightItems.map((text: string) => ({ id: Math.random().toString(36).substring(7), text }));
    }
    if (config?.pairs && Array.isArray(config.pairs) && config.pairs.length > 0) {
      return config.pairs.map((p: any) => ({ id: Math.random().toString(36).substring(7), text: p.right || "" }));
    }
    return [
      { id: "1", text: "" },
      { id: "2", text: "" },
    ];
  });

  const [matches, setMatches] = useState<Record<number, number>>(() => {
    if (config?.matches && typeof config.matches === "object" && Object.keys(config.matches).length > 0) {
      const initial: Record<number, number> = {};
      Object.entries(config.matches).forEach(([k, v]) => {
        initial[Number(k)] = Number(v);
      });
      return initial;
    }
    return {};
  });

  const [activeLeftIdx, setActiveLeftIdx] = useState<number | null>(null);

  useEffect(() => {
    const outputLeft = leftItems.map(l => l.text);
    const outputRight = rightItems.map(r => r.text);
    const outputPairs = leftItems.map((l, idx) => {
      const rIdx = matches[idx] ?? idx;
      return { left: l.text, right: rightItems[rIdx]?.text || "" };
    });

    const serializedMatches: Record<string, number> = {};
    Object.entries(matches).forEach(([k, v]) => {
      serializedMatches[k] = v;
    });

    onChange({
      leftItems: outputLeft,
      rightItems: outputRight,
      matches: serializedMatches,
      pairs: outputPairs,
    });
  }, [leftItems, rightItems, matches]);

  const updateLeft = (id: string, text: string) => {
    setLeftItems(prev => prev.map(l => l.id === id ? { ...l, text } : l));
  };

  const updateRight = (id: string, text: string) => {
    setRightItems(prev => prev.map(r => r.id === id ? { ...r, text } : r));
  };

  const addPair = () => {
    setLeftItems(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "" }]);
    setRightItems(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "" }]);
  };

  const removePair = (index: number) => {
    if (leftItems.length <= 2) return;
    setLeftItems(prev => prev.filter((_, i) => i !== index));
    setRightItems(prev => prev.filter((_, i) => i !== index));
    setMatches(prev => {
      const nextMatches: Record<number, number> = {};
      let nextL = 0;
      Object.keys(prev).forEach((k) => {
        const l = Number(k);
        if (l !== index) {
          const r = prev[l];
          const newR = r > index ? r - 1 : r;
          nextMatches[nextL] = newR;
          nextL++;
        }
      });
      return nextMatches;
    });
    if (activeLeftIdx === index) setActiveLeftIdx(null);
  };

  const handleLeftAnchorClick = (lIdx: number) => {
    setActiveLeftIdx(prev => (prev === lIdx ? null : lIdx));
  };

  const handleRightAnchorClick = (rIdx: number) => {
    if (activeLeftIdx === null) {
      // Unlink if clicked when not in active selection mode
      const connectedL = getConnectedLeftIndex(rIdx);
      if (connectedL !== undefined) {
        setMatches(prev => {
          const next = { ...prev };
          delete next[connectedL];
          return next;
        });
      }
      return;
    }

    // Set connection from activeLeftIdx to this rIdx
    setMatches(prev => {
      const next: Record<number, number> = {};
      Object.entries(prev).forEach(([l, r]) => {
        if (Number(l) !== activeLeftIdx && r !== rIdx) {
          next[Number(l)] = r;
        }
      });
      next[activeLeftIdx] = rIdx;
      return next;
    });
    setActiveLeftIdx(null);
  };

  const getConnectedLeftIndex = (rIdx: number): number | undefined => {
    const entry = Object.entries(matches).find(([, r]) => r === rIdx);
    return entry ? Number(entry[0]) : undefined;
  };

  const rowHeight = 48; // px height per row
  const rowGap = 12; // px gap between rows

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold text-shell-secondary uppercase tracking-wider">
          Matching Pairs & Answer Key
        </Label>
        <span className="text-[11px] text-shell-muted">
          Click an anchor to connect pairs
        </span>
      </div>

      {activeLeftIdx !== null && (
        <div className="p-2.5 bg-primary/5 border border-primary/20 rounded-xl text-xs text-primary font-medium flex items-center justify-between animate-in fade-in duration-150">
          <span>
            Connecting Left Item <strong className="underline">#{activeLeftIdx + 1}</strong> — Click an empty Right anchor to connect!
          </span>
          <button
            type="button"
            onClick={() => setActiveLeftIdx(null)}
            className="text-xs text-primary hover:text-primary/90 underline font-semibold cursor-pointer ml-2"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Interactive Connecting Board */}
      <div className="relative border border-shell-border bg-shell-subtle rounded-xl p-4">
        {/* SVG Bezier Connection Strings Overlay */}
        <div className="absolute inset-0 pointer-events-none z-10 hidden sm:block">
          <svg className="w-full h-full">
            {leftItems.map((_, lIdx) => {
              const rIdx = matches[lIdx];
              if (rIdx === undefined || rIdx >= rightItems.length) return null;
              const isSelected = activeLeftIdx === lIdx;

              // Estimated anchor Y positions
              const startY = 32 + lIdx * (rowHeight + rowGap) + rowHeight / 2;
              const endY = 32 + rIdx * (rowHeight + rowGap) + rowHeight / 2;

              return (
                <path
                  key={`line-${lIdx}-${rIdx}`}
                  d={`M calc(50% - 30px) ${startY} C calc(50% - 5px) ${startY}, calc(50% + 5px) ${endY}, calc(50% + 30px) ${endY}`}
                  fill="none"
                  stroke={isSelected ? "#2563eb" : "#94a3b8"}
                  strokeWidth={isSelected ? "2" : "1.5"}
                  strokeDasharray={isSelected ? "3,3" : "none"}
                  opacity={isSelected ? 1 : 0.75}
                  className="transition-all duration-200"
                />
              );
            })}
          </svg>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 relative z-20">
          {/* Left Column (Terms) */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold text-shell-muted uppercase tracking-wider pb-1 border-b border-shell-border flex items-center justify-between">
              <span>Left Terms</span>
              <span className="text-[10px] text-shell-muted font-normal">Connect Anchor</span>
            </div>

            <div className="space-y-3">
              {leftItems.map((left, lIdx) => {
                const isSelected = activeLeftIdx === lIdx;
                const isConnected = matches[lIdx] !== undefined;

                return (
                  <div
                    key={left.id}
                    className={`flex items-center gap-2 p-1.5 rounded-xl border bg-shell-surface transition-all ${
                      isSelected ? "border-primary/40 ring-2 ring-primary/20 shadow-none" : "border-shell-border shadow-none"
                    }`}
                  >
                    {/* Left Order Number Circle Badge (Small & Subtle) */}
                    <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 bg-shell-subtle border border-shell-border text-shell-secondary">
                      {lIdx + 1}
                    </span>

                    <Input
                      className="h-8 text-xs border-transparent focus-visible:ring-0 focus-visible:border-primary/30 shadow-none px-2 flex-1"
                      placeholder={`Term ${lIdx + 1}...`}
                      value={left.text}
                      onChange={(e) => updateLeft(left.id, e.target.value)}
                    />

                    {/* Left Anchor Button (Small Minimalist Connector Dot) */}
                    <button
                      type="button"
                      onClick={() => handleLeftAnchorClick(lIdx)}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? "bg-primary/5 border-primary ring-2 ring-primary/40 shadow-none"
                          : isConnected
                            ? "border-primary/30 bg-primary/10 hover:bg-primary/5"
                            : "border-shell-border bg-shell-subtle hover:border-primary/30 hover:bg-shell-subtle"
                      }`}
                      title={`Click to connect Left #${lIdx + 1}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full transition-colors ${isSelected ? "bg-primary scale-125" : isConnected ? "bg-primary" : "bg-shell-border"}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (Definitions / Matches) */}
          <div className="space-y-3">
            <div className="text-[11px] font-bold text-shell-muted uppercase tracking-wider pb-1 border-b border-shell-border flex items-center justify-between">
              <span>Right Definitions</span>
              <span className="text-[10px] text-shell-muted font-normal">Matched Left #</span>
            </div>

            <div className="space-y-3">
              {rightItems.map((right, rIdx) => {
                const connectedLIdx = getConnectedLeftIndex(rIdx);
                const isConnected = connectedLIdx !== undefined;

                return (
                  <div
                    key={right.id}
                    className="flex items-center gap-2 p-1.5 rounded-xl border border-shell-border bg-shell-surface shadow-none transition-all hover:border-primary/30"
                  >
                    {/* Right Anchor Button (Small, empty until connected with left order number) */}
                    <button
                      type="button"
                      onClick={() => handleRightAnchorClick(rIdx)}
                      className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold transition-all shrink-0 cursor-pointer ${
                        isConnected
                          ? "bg-primary/5 border-primary/20 text-primary shadow-none"
                          : "bg-shell-surface text-transparent border border-dashed border-shell-border hover:border-primary/30 hover:bg-shell-subtle"
                      } ${activeLeftIdx !== null ? "animate-pulse ring-2 ring-primary/30" : ""}`}
                      title={
                        activeLeftIdx !== null
                          ? `Click to connect with Left #${activeLeftIdx + 1}`
                          : isConnected
                            ? `Connected to Left #${(connectedLIdx ?? 0) + 1} (Click to unlink)`
                            : "Click to pair"
                      }
                    >
                      {isConnected ? (connectedLIdx ?? 0) + 1 : ""}
                    </button>

                    <Input
                      className="h-8 text-xs border-transparent focus-visible:ring-0 focus-visible:border-primary/30 shadow-none px-2 flex-1"
                      placeholder={`Definition ${rIdx + 1}...`}
                      value={right.text}
                      onChange={(e) => updateRight(right.id, e.target.value)}
                    />

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-shell-muted hover:text-red-500 shrink-0"
                      onClick={() => removePair(rIdx)}
                      disabled={leftItems.length <= 2}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="text-xs border-shell-border bg-shell-surface hover:bg-shell-subtle text-shell-secondary shadow-none"
        onClick={addPair}
      >
        <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-primary" />
        Add Matching Pair
      </Button>
    </div>
  );
}

// 6. Question Answer
const GAP_PATTERN = /(?:_{2,}|\[(?:blank|gap)\])/i;

const countGaps = (text: string) =>
  (String(text ?? "").match(new RegExp(GAP_PATTERN.source, "gi")) ?? []).length;

export function QuestionAnswerConfigUI({ config, onChange, questionText }: ConfigProps) {
  const [answer, setAnswer] = useState(config?.answer || "");
  const [acceptedAnswers, setAcceptedAnswers] = useState(config?.acceptedAnswers || "");
  const [ignoreSpelling, setIgnoreSpelling] = useState(Boolean(config?.ignoreSpelling));
  const gapCount = countGaps(String(questionText ?? config?.question ?? ""));
  const [gapAnswers, setGapAnswers] = useState<string[]>(() => {
    const stored = Array.isArray(config?.gapAnswers) ? config.gapAnswers : [];
    return Array.from({ length: Math.max(gapCount, stored.length) }, (_, index) =>
      String(stored[index] ?? ""),
    );
  });
  const effectiveGapAnswers = Array.from({ length: gapCount }, (_, index) =>
    gapAnswers[index] ?? "",
  );

  useEffect(() => {
    if (gapCount >= 2) {
      onChange({
        gapAnswers: Array.from({ length: gapCount }, (_, index) => gapAnswers[index] ?? ""),
        ignoreSpelling: ignoreSpelling || undefined,
        answer: undefined,
        acceptedAnswers: undefined,
      });
      return;
    }
    onChange({
      answer,
      acceptedAnswers: acceptedAnswers.trim() ? acceptedAnswers : undefined,
      ignoreSpelling: ignoreSpelling || undefined,
      gapAnswers: undefined,
    });
  }, [answer, acceptedAnswers, ignoreSpelling, gapAnswers, gapCount]);

  return (
    <div className="space-y-3">
      <p className="text-xs text-shell-muted">
        Use __ for each gap. Put | between cells to make a table.
      </p>

      {gapCount >= 2 ? (
        <>
          <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">
            Gap answers
          </Label>
          <p className="text-xs text-shell-muted">
            One answer per gap, in reading order. Use &quot; / &quot; for other accepted answers.
          </p>
          {effectiveGapAnswers.map((value, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="w-14 shrink-0 text-xs font-semibold text-shell-muted">
                Gap {index + 1}
              </span>
              <Input
                className="shadow-none border-shell-border focus-visible:ring-primary/20 font-medium"
                placeholder={`Answer for gap ${index + 1}`}
                value={value}
                onChange={(event) =>
                  setGapAnswers((current) => {
                    const next = Array.from({ length: gapCount }, (_, itemIndex) =>
                      current[itemIndex] ?? "",
                    );
                    next[index] = event.target.value;
                    return next;
                  })
                }
              />
            </div>
          ))}
        </>
      ) : (
        <>
          <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">
            Correct Answer
          </Label>
          <p className="text-xs text-shell-muted mb-2">Capital letters do not matter.</p>
          <Input
            className="shadow-none border-shell-border focus-visible:ring-primary/20 font-medium"
            placeholder="e.g. post office"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
          />
          <Label className="block text-xs font-semibold text-shell-muted">
            Also accept (one per line)
          </Label>
          <Textarea
            rows={2}
            className="shadow-none border-shell-border text-sm"
            placeholder={"the post office\nPO"}
            value={acceptedAnswers}
            onChange={(event) => setAcceptedAnswers(event.target.value)}
          />
        </>
      )}

      <label className="flex items-center gap-2 text-xs font-medium text-shell-secondary">
        <input
          type="checkbox"
          className="h-3.5 w-3.5 accent-primary"
          checked={ignoreSpelling}
          onChange={(event) => setIgnoreSpelling(event.target.checked)}
        />
        Mark for meaning: allow small spelling slips (numbers must still match)
      </label>
    </div>
  );
}

// 7. Ordering
export function OrderingConfigUI({ config, onChange }: ConfigProps) {
  const droppableId = useId();
  const [items, setItems] = useState<{ id: string; text: string }[]>(() => {
    if (config?.items && Array.isArray(config.items)) {
      return config.items.map((i: any) => ({ 
        id: Math.random().toString(36).substring(7), 
        text: typeof i === 'string' ? i : (i?.text || "")
      }));
    }
    return [{ id: "1", text: "" }, { id: "2", text: "" }, { id: "3", text: "" }];
  });

  useEffect(() => {
    onChange({ items: items.map(i => i.text) });
  }, [items]);

  const updateItem = (id: string, text: string) => setItems(prev => prev.map(i => i.id === id ? { ...i, text } : i));
  const addItem = () => setItems(prev => [...prev, { id: Math.random().toString(36).substring(7), text: "" }]);
  const removeItem = (id: string) => {
    if (items.length <= 2) return;
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    if (result.destination.index === result.source.index) return;
    const reordered = Array.from(items);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);
    setItems(reordered);
  };

  return (
    <div className="space-y-3">
      <Label className="text-xs font-semibold text-shell-muted uppercase tracking-wider">Ordered Items</Label>
      <p className="text-xs text-shell-muted mb-2">Input the items in their <strong>correct chronological/sequential order</strong>. Grab the handles to reorder. The system will automatically scramble them for the student.</p>
      
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId={droppableId}>
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-2">
              {items.map((item, index) => (
                <Draggable key={item.id} draggableId={item.id} index={index}>
                  {(dragProvided, snapshot) => (
                    <div
                      ref={dragProvided.innerRef}
                      {...dragProvided.draggableProps}
                      className={`flex items-center gap-2.5 p-1.5 rounded-xl border bg-shell-surface transition-all ${
                        snapshot.isDragging ? "border-primary/40 shadow-none ring-2 ring-primary/20 bg-primary/10 z-50" : "border-shell-border shadow-none"
                      }`}
                    >
                      {/* Drag Grip Handle */}
                      <div
                        {...dragProvided.dragHandleProps}
                        className="p-1 text-shell-muted hover:text-shell-secondary hover:bg-shell-subtle rounded cursor-grab active:cursor-grabbing shrink-0"
                        title="Drag to reorder"
                      >
                        <GripVertical className="w-4 h-4" />
                      </div>

                      {/* Step Number Badge */}
                      <div className="w-5 h-5 rounded-full bg-shell-subtle border border-shell-border flex items-center justify-center text-[11px] font-semibold text-shell-secondary shrink-0">
                        {index + 1}
                      </div>

                      <Input 
                        className="h-8 text-xs border-transparent focus-visible:ring-0 focus-visible:border-primary/30 shadow-none px-2 flex-1"
                        placeholder={`Step ${index + 1}...`}
                        value={item.text}
                        onChange={(e) => updateItem(item.id, e.target.value)}
                      />

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-shell-muted hover:text-red-500 shrink-0"
                        onClick={() => removeItem(item.id)}
                        disabled={items.length <= 2}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      <Button type="button" variant="outline" size="sm" className="mt-2 text-xs border-shell-border bg-shell-surface text-shell-secondary hover:bg-shell-subtle shadow-none" onClick={addItem}>
        <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-primary" /> Add Step
      </Button>
    </div>
  );
}

// 8. Writing practice (QUESTION_ANSWER with config.writing)
const WRITING_TASK_TYPES = [
  { value: "Email", label: "Email" },
  { value: "Letter", label: "Letter" },
  { value: "Article", label: "Article" },
  { value: "Report", label: "Report" },
  { value: "Review", label: "Review" },
  { value: "Form", label: "Form" },
  { value: "list", label: "List" },
];

const WRITING_LEVELS = [
  { value: "ENTRY1", label: "Entry 1" },
  { value: "ENTRY2", label: "Entry 2" },
  { value: "ENTRY3", label: "Entry 3" },
  { value: "LEVEL1", label: "Level 1" },
  { value: "LEVEL2", label: "Level 2" },
];

export function WritingConfigUI({
  config,
  onChange,
  level,
}: ConfigProps & { level?: string }) {
  const taskType = String(config?.taskType ?? "");
  const writingLevel = String(config?.writingLevel ?? level ?? "ENTRY1");
  const update = (patch: Record<string, unknown>) =>
    onChange({ ...config, writing: true, writingLevel, ...patch });

  return (
    <div className="space-y-3">
      <p className="text-xs text-shell-muted">
        Marked against the writing criteria. Learners check their writing before
        submitting, then correct it themselves.
      </p>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Task type
          <select
            value={taskType}
            onChange={(event) =>
              update({ taskType: event.target.value || undefined })
            }
            className="mt-1 h-9 w-full rounded-md border border-shell-border bg-shell-surface px-2 text-sm font-medium text-shell-ink outline-none focus:border-primary"
          >
            <option value="">Choose…</option>
            {WRITING_TASK_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
            {taskType && !WRITING_TASK_TYPES.some((type) => type.value === taskType) && (
              <option value={taskType}>{taskType}</option>
            )}
          </select>
        </label>

        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Writing level
          <select
            value={writingLevel}
            onChange={(event) => update({ writingLevel: event.target.value })}
            className="mt-1 h-9 w-full rounded-md border border-shell-border bg-shell-surface px-2 text-sm font-medium text-shell-ink outline-none focus:border-primary"
          >
            {WRITING_LEVELS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {taskType === "list" ? (
        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Number of items
          <Input
            type="number"
            min={1}
            max={20}
            value={config?.listCount ?? 5}
            onChange={(event) =>
              update({ listCount: Number(event.target.value) || 5 })
            }
            className="mt-1 shadow-none border-shell-border"
          />
        </label>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
            Minimum words
            <Input
              type="number"
              min={0}
              value={config?.targetMin ?? ""}
              placeholder="40"
              onChange={(event) =>
                update({
                  targetMin: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              className="mt-1 shadow-none border-shell-border"
            />
          </label>
          <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
            Word limit
            <Input
              type="number"
              min={1}
              value={config?.wordLimit ?? ""}
              placeholder="72"
              onChange={(event) =>
                update({
                  wordLimit: event.target.value
                    ? Number(event.target.value)
                    : undefined,
                })
              }
              className="mt-1 shadow-none border-shell-border"
            />
          </label>
        </div>
      )}

      <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
        Task points (one per line)
        <Textarea
          rows={3}
          value={config?.taskPoints ?? ""}
          placeholder={"Say why you are writing\nGive the day, date and time"}
          onChange={(event) =>
            update({ taskPoints: event.target.value || undefined })
          }
          className="mt-1 shadow-none border-shell-border text-sm"
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-[1fr_14rem]">
        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Text to reply to (optional)
          <Textarea
            rows={3}
            value={config?.sourceText ?? ""}
            placeholder="The advert, email or notice the learner answers"
            onChange={(event) =>
              update({ sourceText: event.target.value || undefined })
            }
            className="mt-1 shadow-none border-shell-border text-sm"
          />
        </label>
        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Picture link (optional)
          <Input
            value={config?.sourceImage ?? ""}
            placeholder="https://…/advert.png"
            onChange={(event) =>
              update({ sourceImage: event.target.value.trim() || undefined })
            }
            className="mt-1 shadow-none border-shell-border"
          />
        </label>
      </div>

      {taskType === "Form" && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-shell-muted">
          Form fields (one per line)
          <Textarea
            rows={4}
            value={config?.formFields ?? ""}
            placeholder={"Name\nTitle: Mr / Mrs / Ms\nDate\nSignature"}
            onChange={(event) =>
              update({ formFields: event.target.value || undefined })
            }
            className="mt-1 shadow-none border-shell-border text-sm"
          />
          <span className="mt-1 block text-[11px] font-normal normal-case tracking-normal text-shell-muted">
            Choices use <span className="font-medium">Title: Mr / Mrs / Ms</span>.
            A field named Signature shows a signature box; Date shows DD/MM/YYYY.
          </span>
        </label>
      )}
    </div>
  );
}
