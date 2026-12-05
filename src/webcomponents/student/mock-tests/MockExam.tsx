"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Headphones,
  Loader2,
  Mic,
  Pencil,
  Send,
  Square,
  Timer,
  Volume2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { QuestionRenderer } from "./questions/QuestionRenderer";
import { cn } from "@/lib/utils";
import { DEFAULT_READ_SECONDS } from "./listeningSkills";
import { confirmDialog } from "@/components/ui/confirm-dialog";

export const SKILL_ICON = { LISTENING: Headphones, READING: BookOpen, WRITING: Pencil, SPEAKING: Mic } as const;
export const SKILL_LABEL = { LISTENING: "Listening", READING: "Reading", WRITING: "Writing", SPEAKING: "Speaking" } as const;

export type ExamSaved = {
  answers: Record<string, any>;
  writing: Record<string, string>;
  speaking: Record<string, string>;
};

type Screen =
  | { kind: "section"; section: any }
  // A listening recording with its questions: the whole section's, or one question with its own clip.
  | { kind: "task"; section: any; audioUrl: string; questions: any[]; number?: number; count?: number }
  | { kind: "question"; section: any; question: any; part: any | null; number: number; count: number };

export const formatTime = (seconds: number) => {
  const safe = Math.max(0, seconds);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const lines = (value: unknown) => String(value ?? "").split("\n").map((line) => line.trim()).filter(Boolean);
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-ui font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-40";

// One screen per question, sections in a fixed order, no going back.
const buildScreens = (sections: any[]): Screen[] =>
  sections.flatMap((section) => {
    const questions = (section.questions ?? []).filter((q: any) => q.type !== "INSTRUCTION");
    if (!questions.length) return [];
    let part: any = null;
    let number = 0;
    const screens: Screen[] = [{ kind: "section", section }];
    // A listening task with one recording works like a paper: all its questions on one screen.
    if (section.skill === "LISTENING" && section.audioUrl) {
      return [...screens, { kind: "task", section, audioUrl: section.audioUrl, questions: section.questions ?? [] }];
    }
    for (const question of section.questions ?? []) {
      if (question.type === "INSTRUCTION") part = question;
      else if (section.skill === "LISTENING" && question.config?.audioUrl) {
        // Its clip (the question read aloud, then a short recording) plays like a section recording.
        screens.push({ kind: "task", section, audioUrl: question.config.audioUrl, questions: [...(part ? [part] : []), question], number: ++number, count: questions.length });
        part = null;
      } else screens.push({ kind: "question", section, question, part, number: ++number, count: questions.length });
    }
    return screens;
  });

export function MockExam({
  title,
  durationMinutes,
  sections,
  initial,
  deadline,
  attemptId,
  preview = false,
  submitting = false,
  onAnswer,
  onWriting,
  onRecording,
  onSubmit,
  onPreviewFinish,
  onExit,
}: {
  title: string;
  durationMinutes: number;
  sections: any[];
  initial?: Partial<ExamSaved>;
  /** Epoch ms when time runs out; called when the learner presses Begin. */
  deadline?: () => number;
  /** Persists per-section start times across refreshes (student runner only). */
  attemptId?: string;
  preview?: boolean;
  submitting?: boolean;
  onAnswer?: (sectionId: string, questionId: string, value: any) => void;
  onWriting?: (sectionId: string, questionId: string, text: string) => void;
  /** Gets the answer as 16 kHz mono WAV. Rejects (with the server's message) when it could not be marked. */
  onRecording: (sectionId: string, questionId: string, wav: Blob) => Promise<void>;
  onSubmit: () => void;
  /** Preview only: called with every answer (writing as { text }) when the preview ends, to show results. */
  onPreviewFinish?: (answers: Record<string, any>) => void;
  onExit: () => void;
}) {
  const screens = useMemo(() => buildScreens(sections), [sections]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [step, setStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);
  const [answers, setAnswers] = useState<Record<string, any>>(initial?.answers ?? {});
  const [writing, setWriting] = useState<Record<string, string>>(initial?.writing ?? {});
  const [speaking, setSpeaking] = useState<Record<string, string>>(initial?.speaking ?? {});
  const deadlineAt = useRef(0);
  const timeUp = useRef(false);

  // The time-up timer keeps the first render's closure, so it reads the answers from here.
  const latest = useRef({ answers, writing });
  latest.current = { answers, writing };
  // The parent guards double submits and may let the learner retry after a failure.
  const finish = () => {
    if (!preview) return onSubmit();
    if (!onPreviewFinish) return setFinished(true);
    const written = Object.entries(latest.current.writing).map(([id, text]) => [id, { text }]);
    onPreviewFinish({ ...latest.current.answers, ...Object.fromEntries(written) });
  };

  useEffect(() => {
    if (!started) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineAt.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !timeUp.current) {
        timeUp.current = true;
        finish();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started]);

  const sectionStarts = useRef<Record<string, number>>({});
  const [sectionSecondsLeft, setSectionSecondsLeft] = useState<number | null>(null);
  const [sectionNotice, setSectionNotice] = useState<string | null>(null);

  const sectionStartFor = (section: any) => {
    const key = attemptId ? `mock-section-start:${attemptId}:${section.id}` : null;
    if (key) {
      try {
        const stored = Number(window.localStorage.getItem(key));
        if (Number.isFinite(stored) && stored > 0) return stored;
      } catch {
        // Storage can be unavailable; fall back to an in-memory start.
      }
    }
    if (!sectionStarts.current[section.id]) {
      sectionStarts.current[section.id] = Date.now();
    }
    const startedAt = sectionStarts.current[section.id];
    if (key) {
      try {
        window.localStorage.setItem(key, String(startedAt));
      } catch {
        // Ignore storage failures; the timer still runs in memory.
      }
    }
    return startedAt;
  };

  const nextSectionStep = (section: any) => {
    const currentIndex = sections.findIndex((item: any) => item.id === section.id);
    const nextSection = sections[currentIndex + 1];
    if (!nextSection) return screens.length - 1;
    const nextIndex = screens.findIndex(
      (item) => item.kind === "section" && item.section.id === nextSection.id,
    );
    return nextIndex >= 0 ? nextIndex : screens.length - 1;
  };

  // shortcut: section time is enforced in the browser only; enforce on the server if learners start bypassing it.
  useEffect(() => {
    if (!started) return;
    const current = screens[step]?.section;
    const limit = Number(current?.timeLimit);
    if (!current || !Number.isFinite(limit) || limit <= 0) {
      setSectionSecondsLeft(null);
      return;
    }

    const deadlineAt = sectionStartFor(current) + limit * 60_000;
    let advance: ReturnType<typeof setTimeout> | null = null;

    const tick = () => {
      const left = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
      setSectionSecondsLeft(left);
      if (left === 0 && !preview && !advance) {
        setSectionNotice("Time is up for this part.");
        advance = setTimeout(() => {
          setSectionNotice(null);
          // The last part running out of time ends the test, as in the real exam.
          if (sections[sections.length - 1]?.id === current.id) finish();
          else setStep(nextSectionStep(current));
        }, 1600);
      }
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => {
      clearInterval(timer);
      if (advance) clearTimeout(advance);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, step, preview]);

  const begin = () => {
    deadlineAt.current = deadline?.() ?? Date.now() + durationMinutes * 60_000;
    setStarted(true);
  };

  const confirmFinish = async () => {
    const ok = await confirmDialog(
      preview
        ? { title: "End the preview now?", confirmLabel: "End preview" }
        : { title: "Submit this mock exam now?", description: "You can't change your answers afterwards.", confirmLabel: "Submit" },
    );
    if (ok) finish();
  };

  const screen = screens[step];
  const isLast = step >= screens.length - 1;
  const next = () => (isLast ? confirmFinish() : setStep((value) => value + 1));
  // Listening task screens hold their questions too, so count questions, not screens.
  const gradable = sections.reduce((total, item) => total + (item.questions ?? []).filter((q: any) => q.type !== "INSTRUCTION").length, 0);

  if (!started) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-10">
        <div className="rounded-xl border border-shell-border bg-shell-surface p-6 sm:p-8">
          {preview && <PreviewBadge />}
          <h1 className="text-page font-semibold text-shell-ink">{title || "Untitled mock test"}</h1>
          <p className="mt-1 text-ui text-shell-secondary">
            {gradable} questions · {durationMinutes} minutes
          </p>
          <ul className="mt-5 divide-y divide-shell-border rounded-lg border border-shell-border">
            {screens.filter((s) => s.kind === "section").map(({ section }) => {
              const Icon = SKILL_ICON[section.skill as keyof typeof SKILL_ICON] ?? BookOpen;
              return (
                <li key={section.id} className="flex items-center gap-3 px-4 py-3 text-ui">
                  <Icon size={16} className="text-shell-muted" />
                  <span className="flex-1 font-medium text-shell-ink">{section.title}</span>
                  <span className="font-figure text-xs text-shell-muted">
                    {(section.questions ?? []).filter((q: any) => q.type !== "INSTRUCTION").length}
                  </span>
                </li>
              );
            })}
          </ul>
          <ul className="mt-5 list-disc space-y-1.5 pl-5 text-ui text-shell-secondary">
            <li>The clock starts when you press Begin.</li>
            <li>Sections run in order and you cannot go back to an earlier question.</li>
            <li>Listening clips play on their own. Turn your sound on.</li>
            <li>Speaking needs your microphone. The examiner asks, you get a short countdown, then recording starts.</li>
          </ul>
          {!screens.length && (
            <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-ui text-amber-800">
              This mock has no questions yet.
            </p>
          )}
          <div className="mt-6 flex gap-2">
            <button type="button" onClick={begin} disabled={!screens.length} className={PRIMARY}>
              Begin test
            </button>
            <button type="button" onClick={onExit} className="rounded-lg border border-shell-border px-4 py-2.5 text-ui font-medium text-shell-secondary hover:bg-shell-subtle">
              {preview ? "Exit preview" : "Back"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-12 text-center">
        <CheckCircle2 size={40} className="mx-auto text-emerald-600" />
        <h1 className="mt-3 text-page font-semibold text-shell-ink">Preview finished</h1>
        <p className="mt-1 text-ui text-shell-secondary">
          Learners see their marked report here. Nothing from this preview was saved.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" onClick={onExit} className={PRIMARY}>Back to builder</button>
        </div>
      </div>
    );
  }

  const section = screen.section;
  const SectionIcon = SKILL_ICON[section.skill as keyof typeof SKILL_ICON] ?? BookOpen;

  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-shell-border bg-shell-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-overline font-semibold uppercase tracking-[0.08em] text-primary">
              <SectionIcon size={13} /> {SKILL_LABEL[section.skill as keyof typeof SKILL_LABEL] ?? section.skill}
              {screen.kind !== "section" && screen.number != null && (
                <span className="font-figure text-shell-muted"> · {screen.number}/{screen.count}</span>
              )}
              {preview && <span className="ml-2 rounded bg-amber-100 px-1.5 text-amber-800">Preview</span>}
            </p>
            <h1 className="truncate text-ui font-semibold text-shell-ink">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className={cn("font-figure inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-ui font-semibold", secondsLeft < 300 ? "bg-rose-50 text-rose-700" : "bg-shell-subtle text-shell-ink")}>
              <Clock3 size={15} /> {formatTime(secondsLeft)}
            </span>
            {sectionSecondsLeft != null && (
              <span
                title="Time left for this section"
                className={cn(
                  "font-figure inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-ui font-semibold",
                  sectionSecondsLeft < 60
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                    : "bg-shell-subtle text-shell-ink",
                )}
              >
                <Timer size={15} /> {formatTime(sectionSecondsLeft)}
              </span>
            )}
            <button type="button" onClick={confirmFinish} disabled={submitting} className={cn(PRIMARY, "py-2")}>
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {preview ? "End preview" : "Submit test"}
            </button>
            {preview && (
              <button type="button" onClick={onExit} aria-label="Exit preview" className="rounded-lg p-2 text-shell-muted hover:bg-shell-subtle hover:text-shell-ink">
                <X size={18} />
              </button>
            )}
          </div>
        </div>
        <div className="h-1 bg-shell-subtle">
          <div className="h-full bg-primary transition-[width]" style={{ width: `${((step + 1) / screens.length) * 100}%` }} />
        </div>
      </header>

      {sectionNotice && (
        <div className="mx-auto w-full max-w-6xl px-5 pt-3">
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-ui font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
            {sectionNotice}
          </p>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6">
        {screen.kind === "section" ? (
          <div className="mx-auto max-w-xl rounded-xl border border-shell-border bg-shell-surface p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-shell-accent text-primary">
              <SectionIcon size={22} />
            </span>
            <h2 className="mt-4 text-page font-semibold text-shell-ink">{section.title}</h2>
            {section.instructions && <p className="mt-2 whitespace-pre-wrap text-ui text-shell-secondary">{section.instructions}</p>}
            <button type="button" onClick={next} className={cn(PRIMARY, "mt-6")}>
              Start {SKILL_LABEL[section.skill as keyof typeof SKILL_LABEL]?.toLowerCase() ?? "section"} <ChevronRight size={16} />
            </button>
          </div>
        ) : screen.kind === "task" ? (
          <ListeningTaskScreen
            key={screen.questions.find((question) => question.type !== "INSTRUCTION")?.id ?? section.id}
            section={section}
            audioUrl={screen.audioUrl}
            questions={screen.questions}
            firstNumber={screen.number ?? 1}
            preview={preview}
            answers={answers}
            setAnswer={(questionId, value) => {
              setAnswers((current) => ({ ...current, [questionId]: value }));
              onAnswer?.(section.id, questionId, value);
            }}
            onNext={next}
            isLast={isLast}
          />
        ) : section.skill === "WRITING" ? (
          <WritingScreen
            key={screen.question.id}
            screen={screen}
            text={writing[screen.question.id] ?? (screen.question.config?.taskType === "proofread" ? String(screen.question.config?.proofText ?? "") : "")}
            onChange={(text) => {
              setWriting((current) => ({ ...current, [screen.question.id]: text }));
              onWriting?.(section.id, screen.question.id, text);
            }}
            onNext={next}
            isLast={isLast}
            preview={preview}
          />
        ) : section.skill === "SPEAKING" ? (
          <SpeakingScreen
            key={screen.question.id}
            screen={screen}
            answered={Boolean(speaking[screen.question.id])}
            onRecorded={async (wav) => {
              await onRecording(section.id, screen.question.id, wav);
              setSpeaking((current) => ({ ...current, [screen.question.id]: "done" }));
            }}
            onNext={next}
            isLast={isLast}
            preview={preview}
          />
        ) : (
          <ObjectiveScreen
            key={screen.question.id}
            screen={screen}
            answer={answers[screen.question.id]}
            setAnswer={(value) => {
              setAnswers((current) => ({ ...current, [screen.question.id]: value }));
              onAnswer?.(section.id, screen.question.id, value);
            }}
            onNext={next}
            isLast={isLast}
          />
        )}
      </main>
    </div>
  );
}

const PreviewBadge = () => (
  <p className="mb-3 inline-flex rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
    Preview: answers and recordings are not saved
  </p>
);

const PartHeader = ({ part }: { part: any }) => {
  const text = part?.config?.question || part?.config?.heading || part?.config?.instruction;
  if (!text) return null;
  const [heading, ...rest] = lines(text);
  return (
    <div className="mb-4">
      <p className="text-ui font-semibold text-shell-ink">{heading}</p>
      {rest.length > 0 && <p className="mt-0.5 text-ui text-shell-secondary">{rest.join(" ")}</p>}
    </div>
  );
};

const NextButton = ({ onNext, isLast, disabled }: { onNext: () => void; isLast: boolean; disabled?: boolean }) => (
  <div className="mt-6 flex justify-end">
    <button type="button" onClick={onNext} disabled={disabled} className={PRIMARY}>
      {isLast ? "Finish test" : "Next"} <ChevronRight size={16} />
    </button>
  </div>
);

const ObjectiveScreen = ({ screen, answer, setAnswer, onNext, isLast }: { screen: Extract<Screen, { kind: "question" }>; answer: any; setAnswer: (value: any) => void; onNext: () => void; isLast: boolean }) => {
  const { section, question, part } = screen;
  const passage = section.skill === "READING" ? section.context : null;
  const card = (
    <div className="rounded-xl border border-shell-border bg-shell-surface p-5 sm:p-6">
      <PartHeader part={part} />
      <QuestionRenderer question={question} userAnswer={answer} setAnswer={setAnswer} />
      <NextButton onNext={onNext} isLast={isLast} />
    </div>
  );
  if (!passage?.content && !passage?.imageUrl) return <div className="mx-auto max-w-2xl">{card}</div>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-shell-border bg-shell-surface p-5 sm:p-6 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
        {passage.imageUrl && <img src={passage.imageUrl} alt="Reading material" className="mx-auto mb-4 max-h-[60vh] object-contain" />}
        {passage.content && (
          <div
            className="prose prose-sm max-w-none leading-relaxed text-shell-secondary dark:prose-invert"
            dangerouslySetInnerHTML={{ __html: String(passage.content).replace(/&nbsp;/g, " ") }}
          />
        )}
      </div>
      {card}
    </div>
  );
};

// The recording plays once by itself; after that the learner chooses to replay it, up to the section's play count.
type ListeningPhase = "reading" | "playing" | "blocked" | "heard";

const ListeningTaskScreen = ({
  section,
  audioUrl,
  questions,
  firstNumber,
  preview,
  answers,
  setAnswer,
  onNext,
  isLast,
}: {
  section: any;
  audioUrl: string;
  questions: any[];
  firstNumber: number;
  preview: boolean;
  answers: Record<string, any>;
  setAnswer: (questionId: string, value: any) => void;
  onNext: () => void;
  isLast: boolean;
}) => {
  const plays = Number(section.plays) || 2;
  const [phase, setPhase] = useState<ListeningPhase>(Number(section.readSeconds ?? DEFAULT_READ_SECONDS) > 0 ? "reading" : "playing");
  const [count, setCount] = useState(Number(section.readSeconds ?? DEFAULT_READ_SECONDS));
  const [play, setPlay] = useState(1);
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audio.current?.pause(), []);

  // Reading time counts down; then the recording starts.
  useEffect(() => {
    if (phase !== "reading") return;
    if (count <= 0) {
      setPhase("playing");
      return;
    }
    const timer = setTimeout(() => setCount((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, count]);

  useEffect(() => {
    if (phase !== "playing" || !audio.current) return;
    audio.current.currentTime = 0;
    // Browsers can refuse to start sound on their own; then the learner starts it.
    audio.current.play().catch(() => setPhase("blocked"));
  }, [phase, play]);

  const ended = () => setPhase("heard");
  const left = plays - play;
  const heardOnce = play > 1 || phase === "heard";
  const playAgain = () => {
    setPlay((value) => value + 1);
    setPhase("playing");
  };

  let number = firstNumber - 1;
  return (
    <div className="mx-auto max-w-3xl">
      <div className="sticky top-[69px] z-10 mb-4 rounded-xl border border-shell-border bg-shell-surface p-4 shadow-sm">
        <audio
          ref={audio}
          src={audioUrl}
          preload="auto"
          onEnded={ended}
          onTimeUpdate={(event) => {
            const { currentTime, duration } = event.currentTarget;
            setProgress(duration ? currentTime / duration : 0);
          }}
        />
        <div className="flex items-center gap-3">
          <Volume2 size={18} className={cn("shrink-0", phase === "playing" ? "animate-pulse text-primary" : "text-shell-muted")} />
          <p className="flex-1 text-ui font-medium text-shell-ink" aria-live="polite">
            {phase === "reading" && <>Read the questions. The recording starts in <span className="font-figure">{count}s</span>.</>}
            {phase === "playing" && <>Playing the recording · {play} of {plays}</>}
            {phase === "blocked" && <>Your browser paused the sound.</>}
            {phase === "heard" &&
              (left > 0 ? (
                <>You can play the recording again ({left} more {left === 1 ? "time" : "times"}).</>
              ) : (
                <>The recording has finished. Check your answers, then continue.</>
              ))}
          </p>
          {phase === "blocked" && (
            <button type="button" onClick={() => setPhase("playing")} className={cn(PRIMARY, "py-1.5")}>
              Play recording
            </button>
          )}
          {phase === "heard" && left > 0 && (
            <button type="button" onClick={playAgain} className={cn(PRIMARY, "py-1.5")}>
              <Volume2 size={15} /> Play again
            </button>
          )}
          {phase === "reading" && (
            <button type="button" onClick={() => setCount(0)} className="text-xs font-medium text-primary hover:underline">
              Start now
            </button>
          )}
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-shell-subtle">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${phase === "playing" ? progress * 100 : phase === "heard" ? 100 : 0}%` }}
          />
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((question: any) =>
          question.type === "INSTRUCTION" ? (
            <PartHeader key={question.id} part={question} />
          ) : (
            <div key={question.id} className="rounded-xl border border-shell-border bg-shell-surface p-5">
              <p className="font-figure mb-2 text-xs font-semibold text-shell-muted">Question {++number}</p>
              <QuestionRenderer question={question} userAnswer={answers[question.id]} setAnswer={(value) => setAnswer(question.id, value)} />
            </div>
          ),
        )}
      </div>
      <NextButton onNext={onNext} isLast={isLast} disabled={!preview && !heardOnce} />
    </div>
  );
};

// A form answer is saved as "Label: value" lines, so marking and reloads both read plain text.
export type FormFieldKind = "plain" | "choice" | "signature" | "date";
export type FormField = {
  raw: string;
  label: string;
  kind: FormFieldKind;
  options?: string[];
};

export const parseFormField = (field: string): FormField => {
  const raw = field.trim();
  const colon = raw.indexOf(":");
  if (colon > 0) {
    const after = raw.slice(colon + 1);
    if (after.includes(" / ")) {
      return {
        raw,
        label: raw.slice(0, colon).trim(),
        kind: "choice",
        options: after
          .split(" / ")
          .map((option) => option.trim())
          .filter(Boolean),
      };
    }
  }
  if (/signature/i.test(raw)) return { raw, label: raw, kind: "signature" };
  if (/date/i.test(raw)) return { raw, label: raw, kind: "date" };
  return { raw, label: raw, kind: "plain" };
};

const formFieldLabel = (field: string) => parseFormField(field).label;

export const formToText = (fields: string[], values: Record<string, string>) =>
  fields
    .map((field) => {
      const label = formFieldLabel(field);
      return `${label}: ${(values[label] ?? "").replace(/\s*\n\s*/g, " ")}`;
    })
    .join("\n");

export const textToForm = (fields: string[], text: string) =>
  Object.fromEntries(
    fields.map((field) => {
      const label = formFieldLabel(field);
      return [
        label,
        text.split("\n").find((line) => line.startsWith(`${label}: `))?.slice(label.length + 2) ?? "",
      ];
    }),
  );

const WritingSource = ({ config }: { config: any }) =>
  config?.sourceText || config?.sourceImage ? (
    <div className="mb-4 rounded-lg border border-shell-border bg-shell-subtle p-4">
      <p className="text-overline font-semibold uppercase tracking-[0.08em] text-shell-muted">Read this first</p>
      {config.sourceImage && <img src={config.sourceImage} alt="The text to reply to" className="mt-2 max-h-[50vh] rounded object-contain" />}
      {config.sourceText && <p className="mt-2 whitespace-pre-wrap text-ui leading-6 text-shell-ink">{config.sourceText}</p>}
    </div>
  ) : null;

// In preview every Next is open, so an admin can look through the whole paper.
const WritingScreen = ({ screen, text, onChange, onNext, isLast, preview }: { screen: Extract<Screen, { kind: "question" }>; text: string; onChange: (text: string) => void; onNext: () => void; isLast: boolean; preview: boolean }) => {
  const { question, part } = screen;
  const config = question.config ?? {};
  const taskType = String(config.taskType ?? "");
  const isList = taskType.toLowerCase() === "list";
  const isProofread = taskType.toLowerCase() === "proofread";
  const fields = config.formFields != null ? lines(config.formFields) : null;
  const parsedFields = fields?.map(parseFormField) ?? null;
  const min = fields || isList || isProofread ? 0 : Number(config.targetMin) || 0;
  const max = fields || isList || isProofread ? 0 : Number(config.wordLimit) || 0;
  const words = countWords(text);
  const tone = max && words > max ? "text-rose-600" : words >= min && words > 0 ? "text-emerald-600" : "text-amber-600";
  const values = fields ? textToForm(fields, text) : {};
  const listCount = Math.max(1, Number(config.listCount) || 5);
  const listItems = isList
    ? Array.from({ length: listCount }, (_, index) => {
        const line = text.split("\n").find((item) => item.trim().startsWith(`${index + 1}.`));
        return line ? line.replace(/^\s*\d+\.\s?/, "") : "";
      })
    : [];
  const setListItem = (index: number, value: string) => {
    const next = listItems.map((item, itemIndex) => (itemIndex === index ? value : item));
    onChange(next.map((item, itemIndex) => `${itemIndex + 1}. ${item}`).join("\n"));
  };
  const hasListItem = listItems.some((item) => item.trim());
  const taskLabel = isList ? "List" : isProofread ? "Proofreading" : config.taskType;

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-shell-border bg-shell-surface p-5 sm:p-6">
      <PartHeader part={part} />
      <WritingSource config={config} />
      <div className="rounded-lg bg-sky-500/5 p-4">
        {taskLabel && (
          <span className="inline-flex rounded-md bg-sky-500/10 px-2 py-0.5 text-xs font-semibold text-sky-800 dark:text-sky-300">{taskLabel}</span>
        )}
        <p className="mt-2 whitespace-pre-wrap text-ui leading-6 text-shell-ink">{config.question}</p>
        {isList && <p className="mt-2 text-xs font-semibold text-sky-800 dark:text-sky-300">Write {listCount} things.</p>}
        {isProofread && <p className="mt-2 text-xs font-semibold text-sky-800 dark:text-sky-300">Find and correct the mistakes.</p>}
        {!isList && !isProofread && (min > 0 || max > 0) && (
          <p className="mt-2 text-xs font-semibold text-sky-800 dark:text-sky-300">
            {min && max ? `Write ${min}–${max} words.` : min ? `Write at least ${min} words.` : `Write up to ${max} words.`}
          </p>
        )}
      </div>

      {isProofread ? (
        <>
          <textarea
            value={text}
            onChange={(event) => onChange(event.target.value)}
            rows={12}
            autoFocus
            placeholder="Correct the mistakes in the text…"
            className="mt-4 w-full rounded-lg border border-shell-border bg-shell-surface p-4 text-sm leading-7 text-shell-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={async () => {
                const ok = await confirmDialog({
                  title: "Start again with the original text?",
                  description: "Your corrections so far will be removed.",
                  confirmLabel: "Start again",
                  destructive: true,
                });
                if (ok) onChange(String(config.proofText ?? ""));
              }}
              className="rounded-lg border border-shell-border px-3 py-2 text-ui font-medium text-shell-secondary transition-colors hover:bg-shell-subtle"
            >
              Start again
            </button>
          </div>
          <NextButton onNext={onNext} isLast={isLast} />
        </>
      ) : isList ? (
        <>
          <div className="mt-4 space-y-2">
            {listItems.map((item, index) => (
              <label key={index} className="flex items-center gap-3 text-ui font-medium text-shell-secondary">
                <span className="font-figure w-5 shrink-0 text-right text-xs font-semibold text-shell-muted">{index + 1}.</span>
                <input
                  value={item}
                  autoFocus={index === 0}
                  onChange={(event) => setListItem(index, event.target.value)}
                  placeholder="Item"
                  className="w-full rounded-lg border border-shell-border bg-shell-surface px-3 py-2 text-sm text-shell-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                />
              </label>
            ))}
          </div>
          <NextButton onNext={onNext} isLast={isLast} disabled={!preview && !hasListItem} />
        </>
      ) : fields ? (
        <>
          <div className="mt-4 space-y-3">
            {parsedFields!.map((field, index) => {
              const value = values[field.label] ?? "";
              const update = (next: string) =>
                onChange(formToText(fields, { ...values, [field.label]: next }));
              if (field.kind === "choice") {
                return (
                  <div key={field.label} className="block text-ui font-medium text-shell-secondary">
                    {field.label}
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {field.options!.map((option) => (
                        <button
                          key={option}
                          type="button"
                          aria-pressed={value === option}
                          onClick={() => update(option)}
                          className={cn(
                            "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                            value === option
                              ? "border-primary bg-shell-accent text-primary"
                              : "border-shell-border bg-shell-surface text-shell-secondary hover:bg-shell-subtle",
                          )}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
              if (field.kind === "signature") {
                return (
                  <label key={field.label} className="block text-ui font-medium text-shell-secondary">
                    {field.label}
                    <input
                      value={value}
                      autoFocus={index === 0}
                      onChange={(event) => update(event.target.value)}
                      placeholder="Sign here (type your name)"
                      style={{ fontFamily: '"Snell Roundhand", "Bradley Hand", "Segoe Script", "Comic Sans MS", cursive' }}
                      className="mt-1.5 w-full border-0 border-b-2 border-shell-border bg-transparent px-1 py-2 text-lg text-shell-ink outline-none focus:border-primary"
                    />
                  </label>
                );
              }
              return (
                <label key={field.label} className="block text-ui font-medium text-shell-secondary">
                  {field.label}
                  <input
                    value={value}
                    autoFocus={index === 0}
                    onChange={(event) => update(event.target.value)}
                    placeholder={field.kind === "date" ? "DD/MM/YYYY" : undefined}
                    className="mt-1.5 w-full rounded-lg border border-shell-border bg-shell-surface px-3 py-2 text-sm text-shell-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                </label>
              );
            })}
          </div>
          <NextButton onNext={onNext} isLast={isLast} />
        </>
      ) : (
        <>
          <textarea
            value={text}
            onChange={(event) => onChange(event.target.value)}
            rows={12}
            autoFocus
            placeholder="Write your answer here…"
            className="mt-4 w-full rounded-lg border border-shell-border bg-shell-surface p-4 text-sm leading-7 text-shell-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <p className={cn("font-figure mt-1 text-right text-xs font-semibold", tone)}>
            {words}{max ? ` / ${max}` : ""} words
          </p>
          {min > 0 && words < min && <p className="mt-1 text-right text-xs text-shell-muted">Write {min - words} more to continue.</p>}
          <NextButton onNext={onNext} isLast={isLast} disabled={!preview && words < min} />
        </>
      )}
    </div>
  );
};

type Phase = "ready" | "examiner" | "prep" | "recording" | "saving" | "done";

/** Browsers record WebM/MP4, which Gemini doesn't take; turn the recording into 16 kHz mono WAV (about 2 MB a minute). */
const toWav = async (recording: Blob) => {
  const rate = 16000;
  const decoder = new AudioContext();
  const decoded = await decoder.decodeAudioData(await recording.arrayBuffer()).finally(() => void decoder.close());
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const text = (offset: number, value: string) => [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, index) => view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true));
  return new Blob([view], { type: "audio/wav" });
};

const METER_BARS = 48;
const METER_STEP_MS = 70;

/** A waveform that scrolls from right to left and spikes when the learner speaks, like a voice note in a messaging app. */
const VoiceMeter = ({ stream }: { stream: MediaStream }) => {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    // Made after the countdown, not in a click, so some browsers start it paused.
    void context.resume();
    const samples = new Float32Array(analyser.fftSize);
    const history: number[] = Array(METER_BARS).fill(0);
    let peak = 0;
    let last = 0;
    let frame = 0;
    const draw = (now: number) => {
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) sum += sample * sample;
      // Keep the loudest moment since the last step, so short sounds still show.
      peak = Math.max(peak, Math.min(1, Math.sqrt(sum / samples.length) * 6));
      if (now - last >= METER_STEP_MS) {
        last = now;
        history.shift();
        history.push(peak);
        peak = 0;
        bars.current.forEach((bar, index) => {
          if (bar) bar.style.transform = `scaleY(${Math.max(0.08, history[index])})`;
        });
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      void context.close();
    };
  }, [stream]);

  return (
    <div role="img" aria-label="Your voice level" className="flex h-12 w-full max-w-xs items-center justify-between">
      {Array.from({ length: METER_BARS }, (_, index) => (
        <span
          key={index}
          ref={(element) => { bars.current[index] = element; }}
          className="h-full w-[3px] origin-center rounded-full bg-rose-500 transition-transform duration-75"
          style={{ transform: "scaleY(0.08)" }}
        />
      ))}
    </div>
  );
};

const SpeakingScreen = ({
  screen,
  answered,
  onRecorded,
  onNext,
  isLast,
  preview,
}: {
  screen: Extract<Screen, { kind: "question" }>;
  answered: boolean;
  onRecorded: (wav: Blob) => Promise<void>;
  onNext: () => void;
  isLast: boolean;
  preview: boolean;
}) => {
  const { question, part } = screen;
  const prep = Number(question.config?.prepSeconds ?? 3) || 0;
  const limit = Number(question.config?.speakSeconds) || 60;
  const [phase, setPhase] = useState<Phase>(answered ? "done" : "ready");
  const [count, setCount] = useState(0);
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const examiner = useRef<HTMLAudioElement | null>(null);

  const stopAll = () => {
    examiner.current?.pause();
    window.speechSynthesis?.cancel();
    stream.current?.getTracks().forEach((track) => track.stop());
  };
  useEffect(() => stopAll, []);

  // Countdowns for preparation and speaking time.
  useEffect(() => {
    if (phase !== "prep" && phase !== "recording") return;
    if (count <= 0) {
      if (phase === "prep") void startRecording();
      else stopRecording();
      return;
    }
    const timer = setTimeout(() => setCount((value) => value - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, count]);

  const toPrep = () => {
    setCount(prep);
    setPhase("prep");
  };

  const playExaminer = () => {
    setPhase("examiner");
    const url = question.config?.audioUrl;
    if (url) {
      const audio = new Audio(url);
      examiner.current = audio;
      audio.onended = toPrep;
      audio.onerror = toPrep;
      void audio.play().catch(toPrep);
      return;
    }
    // No recorded examiner audio: the browser's own voice reads the question.
    const text = [question.config?.question, ...lines(question.config?.taskPoints)].filter(Boolean).join(". ");
    if (!window.speechSynthesis || !text) return toPrep();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    utterance.onend = toPrep;
    utterance.onerror = toPrep;
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = media;
      // Only the recording is kept; the server sends it to Gemini for marking when the test is submitted.
      const chunks: Blob[] = [];
      const instance = new MediaRecorder(media);
      recorder.current = instance;
      instance.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
      instance.onstop = async () => {
        media.getTracks().forEach((track) => track.stop());
        setPhase("saving");
        try {
          await onRecorded(await toWav(new Blob(chunks, { type: instance.mimeType || "audio/webm" })));
          setPhase("done");
        } catch (error: any) {
          const message = error?.response?.data?.message;
          toast.error(typeof message === "string" ? message : "Could not check your recording. Please record your answer again.");
          setPhase("ready");
        }
      };
      instance.start();
      setCount(limit);
      setPhase("recording");
    } catch {
      toast.error("Allow microphone access to answer the speaking questions.");
      setPhase("ready");
    }
  };

  // shortcut: stops on the time limit or the button, not on silence; add a silence detector if learners leave long gaps.
  const stopRecording = () => {
    const instance = recorder.current;
    recorder.current = null;
    if (!instance) return;
    instance.stop();
  };

  const points = lines(question.config?.taskPoints);

  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-shell-border bg-shell-surface p-5 sm:p-6">
      <PartHeader part={part} />
      <div className="rounded-lg bg-amber-500/5 p-4">
        <p className="text-overline font-semibold uppercase tracking-[0.08em] text-amber-800">Examiner</p>
        <p className="mt-1 whitespace-pre-wrap text-ui leading-6 text-shell-ink">{question.config?.question}</p>
        {points.length > 0 && (
          <>
            <p className="mt-3 text-overline font-semibold uppercase tracking-[0.08em] text-amber-800">Your task</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-ui text-shell-ink">
              {points.map((point) => <li key={point}>{point}</li>)}
            </ul>
          </>
        )}
        <p className="font-figure mt-3 text-xs text-shell-muted">
          {prep}s to prepare · {limit}s to speak
        </p>
      </div>

      <div className="mt-6 flex min-h-[120px] flex-col items-center justify-center gap-3 text-center">
        {phase === "ready" && (
          <button type="button" onClick={playExaminer} className={PRIMARY}>
            <Volume2 size={16} /> Listen to the examiner and begin
          </button>
        )}
        {phase === "examiner" && (
          <p className="inline-flex items-center gap-2 text-ui font-medium text-shell-secondary">
            <Volume2 size={18} className="animate-pulse text-primary" /> The examiner is speaking…
          </p>
        )}
        {phase === "prep" && (
          <>
            <p className="text-ui text-shell-secondary">Get ready to speak</p>
            <p className="font-figure text-4xl font-semibold text-shell-ink">{count}</p>
          </>
        )}
        {phase === "recording" && (
          <>
            <p className="inline-flex items-center gap-2 text-ui font-semibold text-rose-600">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-600" /> Recording
              <span className="font-figure">{formatTime(count)}</span>
            </p>
            {stream.current && <VoiceMeter stream={stream.current} />}
            <button type="button" onClick={stopRecording} className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-ui font-semibold text-white hover:bg-rose-700">
              <Square size={15} /> Finish speaking
            </button>
          </>
        )}
        {phase === "saving" && (
          <p className="inline-flex items-center gap-2 text-ui text-shell-secondary">
            <Loader2 size={16} className="animate-spin" /> Checking your answer…
          </p>
        )}
        {phase === "done" && (
          // Like the real exam, the learner can't play back or see their answer.
          <p className="inline-flex items-center gap-2 text-ui font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={16} /> Answer saved
          </p>
        )}
      </div>

      <NextButton onNext={onNext} isLast={isLast} disabled={!preview && phase !== "done"} />
    </div>
  );
};
