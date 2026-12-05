"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { MOCK_TESTS_KEY, useGetMockTests } from "@/api/mock-test/query";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { DragDropContext, Draggable, Droppable, type DraggableProvidedDragHandleProps, type DropResult } from "@hello-pangea/dnd";
import {
  ArrowLeft,
  ArrowLeftRight,
  BookOpen,
  Boxes,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  CircleAlert,
  CircleCheck,
  Eye,
  FilePlus2,
  GripVertical,
  Headphones,
  Heading,
  ListChecks,
  ListOrdered,
  ImagePlus,
  Loader2,
  MessageSquareText,
  Mic,
  Pencil,
  Plus,
  Save,
  Send,
  TextCursorInput,
  Timer,
  ToggleLeft,
  Trash2,
  Volume2,
  type LucideIcon,
  Shuffle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  MCQConfigUI,
  TrueFalseConfigUI,
  GapFillConfigUI,
  WordBoxMatchConfigUI,
  MatchingConfigUI,
  QuestionAnswerConfigUI,
  OrderingConfigUI,
} from "./QuestionConfigs";
import { LocalTaskPreview } from "./LocalTaskPreview";
import { generateDraftDialogue, generateDraftSpeech } from "@/api/task/api";
import { DEFAULT_READ_SECONDS, defaultPlays, LISTENING_SKILLS, parseDialogue } from "@/webcomponents/student/mock-tests/listeningSkills";
import { randomScript } from "./sampleScripts";
import { MockExam } from "@/webcomponents/student/mock-tests/MockExam";
import { ResultView } from "@/webcomponents/student/mock-tests/MockTestRunner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  deleteMockTest,
  unpublishMockTest,
  createMockTest,
  MockAwardingBody,
  MockLevel,
  MockSkill,
  MockTest,
  publishMockTest,
  updateMockTest,
  uploadMockAudio,
  uploadMockImage,
  MockTestPayload,
  previewMockResult,
  type MockAttemptPayload,
} from "@/api/mock-test/api";
import { AudioPlayer } from "@/components/ui/audio-player";
import { confirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";

const SKILLS: MockSkill[] = ["LISTENING", "READING", "WRITING", "SPEAKING"];
const WRITING_TASK_TYPES = [
  { value: "Email", label: "Email" },
  { value: "Letter", label: "Letter" },
  { value: "Article", label: "Article" },
  { value: "Report", label: "Report" },
  { value: "Review", label: "Review" },
  { value: "Form", label: "Form" },
  { value: "list", label: "List" },
  { value: "proofread", label: "Proofreading" },
];

const SKILL_META: Record<
  MockSkill,
  { label: string; icon: typeof Headphones; colour: string; description: string }
> = {
  LISTENING: {
    label: "Listening",
    icon: Headphones,
    colour: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    description: "Audio plays from a saved Kokoro recording; the script stays hidden.",
  },
  READING: {
    label: "Reading",
    icon: BookOpen,
    colour: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    description: "Context stays on the left while the learner answers on the right.",
  },
  WRITING: {
    label: "Writing",
    icon: Pencil,
    colour: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    description: "Learner writes a response; the teacher marks it later.",
  },
  SPEAKING: {
    label: "Speaking",
    icon: Mic,
    colour: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    description: "Learner records an answer in the browser; the teacher marks it later.",
  },
};

const LEVELS: { id: MockLevel; label: string }[] = [
  { id: "ENTRY1", label: "Entry 1" },
  { id: "ENTRY2", label: "Entry 2" },
  { id: "ENTRY3", label: "Entry 3" },
  { id: "LEVEL1", label: "Level 1" },
  { id: "LEVEL2", label: "Level 2" },
];

const BOARDS: { id: MockAwardingBody; label: string }[] = [
  { id: "ESB", label: "ESB" },
  { id: "ASCENTIS", label: "Ascentis" },
  { id: "GATEWAY", label: "Gateway" },
  { id: "TRINITY", label: "Trinity" },
];

interface InlineQuestion {
  key: string;
  type: QuestionType;
  content: string;
  marks: string;
  config: Record<string, any>;
}

type QuestionType =
  | "MCQ"
  | "TRUE_FALSE"
  | "GAP_FILL"
  | "WORD_BOX_MATCH"
  | "MATCHING"
  | "QUESTION_ANSWER"
  | "ORDERING"
  | "INSTRUCTION";

interface SectionDraft {
  key: string;
  skill: MockSkill;
  title: string;
  instructions: string;
  timeLimit: string;
  marks: string;
  context: string;
  contextImage: string;
  audioUrl: string;
  audioScript: string;
  plays: string;
  readSeconds: string;
  /** Kokoro voice per speaker name ("" = the single speaker). Saved with the section, hidden from learners. */
  speakerVoices?: Record<string, string>;
  speechSpeed?: string;
  questions: InlineQuestion[];
  prompt: string;
  wordLimit: string;
  prepSeconds: string;
  speakSeconds: string;
  rubric: string;
  answer: string;
  keywords: string;
}

interface BuilderState {
  id?: string;
  status: MockTest["status"];
  title: string;
  description: string;
  entryType: MockLevel;
  awardingBody: "" | MockAwardingBody;
  durationMinutes: string;
  passMark: string;
  sections: SectionDraft[];
}

const uid = () => Math.random().toString(36).slice(2, 10);

const blankSection = (skill: MockSkill, index: number): SectionDraft => ({
  key: uid(),
  skill,
  title: `${SKILL_META[skill].label} — Task ${index + 1}`,
  instructions: "",
  timeLimit: "",
  marks: "",
  context: "",
  contextImage: "",
  audioUrl: "",
  audioScript: "",
  plays: "",
  readSeconds: "",
  questions: [],
  prompt: "",
  wordLimit: "",
  prepSeconds: "",
  speakSeconds: "",
  rubric: "",
  answer: "",
  keywords: "",
});

const blankBuilder = (): BuilderState => ({
  status: "DRAFT",
  title: "",
  description: "",
  entryType: "ENTRY1",
  awardingBody: "",
  durationMinutes: "65",
  passMark: "60",
  sections: [],
});

const numberOrUndefined = (value: string) => {
  const parsed = Number(value);
  return value.trim() && Number.isFinite(parsed) ? parsed : undefined;
};

const sectionToDraft = (section: any): SectionDraft => {
  const content = section.content ?? {};
  const context = content.context?.content ?? "";
  const contextImage = content.context?.imageUrl ?? "";
  const audioUrl = content.audioUrl ?? "";
  const questions: InlineQuestion[] = (
    Array.isArray(content.questions) ? content.questions : []
  ).map((question: any) => {
    const config = { ...(question.config ?? {}) };
    const questionText = String(config.question ?? "");
    const marks = config.marks != null ? String(config.marks) : "1";
    delete config.question;
    delete config.marks;
    delete config.explanation;
    delete config.sectionId;
    return { key: question.id ?? uid(), type: question.type, content: questionText, marks, config };
  });

  return {
    key: section.id ?? uid(),
    skill: section.skill,
    title: section.title ?? "",
    instructions: section.instructions ?? "",
    timeLimit: section.timeLimit != null ? String(section.timeLimit) : "",
    marks: section.marks != null ? String(section.marks) : "",
    context,
    contextImage,
    audioUrl,
    audioScript: content.audioScript ?? "",
    speakerVoices: content.speakerVoices ?? undefined,
    speechSpeed: content.speechSpeed != null ? String(content.speechSpeed) : undefined,
    plays: content.plays != null ? String(content.plays) : "",
    readSeconds: content.readSeconds != null ? String(content.readSeconds) : "",
    questions,
    prompt: content.prompt ?? "",
    wordLimit: content.wordLimit != null ? String(content.wordLimit) : "",
    prepSeconds: content.prepSeconds != null ? String(content.prepSeconds) : "",
    speakSeconds: content.speakSeconds != null ? String(content.speakSeconds) : "",
    rubric: content.rubric ?? "",
    answer: content.answer ?? "",
    keywords: Array.isArray(content.keywords)
      ? content.keywords.join(", ")
      : content.keywords ?? "",
  };
};

const mockToBuilder = (mock: MockTest): BuilderState => ({
  id: mock.id,
  status: mock.status,
  title: mock.title,
  description: mock.description ?? "",
  entryType: mock.entryType,
  awardingBody: mock.awardingBody ?? "",
  durationMinutes: String(mock.durationMinutes),
  passMark: mock.passMark != null ? String(mock.passMark) : "60",
  sections: mock.sections.map(sectionToDraft),
});

type VoiceEngine = "gemini" | "kokoro";
type VoiceAccent = "british" | "american";
// A voice id's first letter says engine and accent: g/u = Gemini British/American, b/a = Kokoro British/American.
// Its second letter says woman (f) or man (m).
// Gemini voices are all the same quality (Google only describes their character) and speak either accent.
const GEMINI_VOICES = [
  ["f", "Achernar", "soft"], ["f", "Sulafat", "warm"], ["f", "Aoede", "breezy"], ["f", "Kore", "firm"], ["f", "Leda", "youthful"],
  ["m", "Algenib", "gravelly"], ["m", "Charon", "informative"], ["m", "Iapetus", "clear"], ["m", "Puck", "upbeat"], ["m", "Orus", "firm"],
] as const;
// Kokoro rates its own voices (A best; B-/C+ good; C okay; D basic).
const KOKORO_VOICES = [
  ["bf_emma", "Emma", "good"], ["bf_isabella", "Isabella", "okay"], ["bf_alice", "Alice", "basic"], ["bf_lily", "Lily", "basic"],
  ["bm_george", "George", "okay"], ["bm_fable", "Fable", "okay"], ["bm_lewis", "Lewis", "basic"], ["bm_daniel", "Daniel", "basic"],
  ["af_heart", "Heart", "best"], ["af_bella", "Bella", "best"], ["af_nicole", "Nicole", "good"], ["af_sarah", "Sarah", "good"],
  ["af_aoede", "Aoede", "good"], ["af_kore", "Kore", "good"], ["af_nova", "Nova", "okay"], ["af_alloy", "Alloy", "okay"],
  ["am_michael", "Michael", "good"], ["am_fenrir", "Fenrir", "good"], ["am_puck", "Puck", "good"], ["am_echo", "Echo", "basic"],
  ["am_eric", "Eric", "basic"], ["am_liam", "Liam", "basic"], ["am_onyx", "Onyx", "basic"],
] as const;
const VOICES = [
  ...GEMINI_VOICES.flatMap(([sex, name, note]) => ["g", "u"].map((code) => ({ id: `${code}${sex}_${name.toLowerCase()}`, name, note }))),
  ...KOKORO_VOICES.map(([id, name, note]) => ({ id, name, note })),
];
const engineOf = (voice = ""): VoiceEngine => (/^[ab]/.test(voice) ? "kokoro" : "gemini");
const accentOf = (voice = ""): VoiceAccent => (/^[au]/.test(voice) ? "american" : "british");
// The accent has its own dropdown, so the voice label is just name and character/grade.
const voiceLabel = (voice: (typeof VOICES)[number]) => `${voice.name} · ${voice.note}`;
const voicesOf = (engine: VoiceEngine, accent: VoiceAccent) =>
  VOICES.filter((voice) => engineOf(voice.id) === engine && accentOf(voice.id) === accent);
const womenOf = (engine: VoiceEngine, accent: VoiceAccent) =>
  voicesOf(engine, accent).filter((voice) => voice.id[1] === "f").map((voice) => voice.id);
const menOf = (engine: VoiceEngine, accent: VoiceAccent) =>
  voicesOf(engine, accent).filter((voice) => voice.id[1] === "m").map((voice) => voice.id);

const MALE_NAME = /^(man|men|mr|male|boy|father|dad|husband|son|brother|uncle|grandfather|grandad|sir|waiter|john|james|david|tom|ali|ahmed|mohammed|omar|paul|peter|mark|sam)$/i;
/** Starting voices: a man-sounding name gets a man's voice, otherwise a woman's; every speaker gets a different one. */
const defaultSpeakerVoices = (speakers: string[], engine: VoiceEngine, accent: VoiceAccent) => {
  const FEMALE = womenOf(engine, accent);
  const MALE = menOf(engine, accent);
  let women = 0;
  let men = 0;
  return Object.fromEntries(
    speakers.map((speaker, index) => {
      const man = MALE_NAME.test(speaker) || (!/^(woman|women|mrs|ms|miss|lady|girl|mother|mum|wife|daughter|sister|aunt|sara|sarah|amina|priya|anna|maria|fatima|emma|lucy|mary)$/i.test(speaker) && index % 2 === 1);
      return [speaker, man ? MALE[men++ % MALE.length] : FEMALE[women++ % FEMALE.length]];
    }),
  );
};

/** The section's voice engine and accent come from its chosen voices; Gemini and British when none are chosen yet. */
const sectionEngine = (section: SectionDraft) => engineOf(Object.values(section.speakerVoices ?? {})[0]);
const sectionAccent = (section: SectionDraft) => accentOf(Object.values(section.speakerVoices ?? {})[0]);

/** The voice for each speaker in this section: the teacher's choice (if it fits the engine), else the starting voice. */
const sectionVoices = (section: SectionDraft, engine = sectionEngine(section), accent = sectionAccent(section)) => {
  const dialogue = parseDialogue(section.audioScript);
  const speakers = dialogue ? dialogue.speakers : [""];
  const defaults = dialogue ? defaultSpeakerVoices(speakers, engine, accent) : { "": womenOf(engine, accent)[0] };
  return Object.fromEntries(
    speakers.map((speaker) => {
      const chosen = section.speakerVoices?.[speaker];
      return [speaker, chosen && engineOf(chosen) === engine && accentOf(chosen) === accent ? chosen : defaults[speaker]];
    }),
  );
};

const QUESTION_OPTIONS: { type: QuestionType; label: string; hint: string; icon: LucideIcon }[] = [
  { type: "MCQ", label: "Multiple choice", hint: "Pick one correct option", icon: ListChecks },
  { type: "TRUE_FALSE", label: "True / False", hint: "Check a statement", icon: ToggleLeft },
  { type: "GAP_FILL", label: "Gap fill", hint: "Choose the missing word", icon: TextCursorInput },
  { type: "QUESTION_ANSWER", label: "Short answer", hint: "Typed answer; __ makes a typed gap", icon: MessageSquareText },
  { type: "MATCHING", label: "Matching", hint: "Pair items together", icon: ArrowLeftRight },
  { type: "ORDERING", label: "Ordering", hint: "Put steps in order", icon: ListOrdered },
  { type: "WORD_BOX_MATCH", label: "Word box", hint: "Choose from a word bank", icon: Boxes },
  { type: "INSTRUCTION", label: "Instruction line", hint: "e.g. Questions 1–5", icon: Heading },
];
// Speaking and writing answers are marked against criteria, not an answer key, so they get one open question type.
const optionsFor = (skill?: MockSkill) =>
  skill === "SPEAKING" || skill === "WRITING"
    ? [
        {
          type: "QUESTION_ANSWER" as QuestionType,
          label: skill === "SPEAKING" ? "Speaking question" : "Writing task",
          hint: skill === "SPEAKING" ? "The examiner asks; the learner answers aloud" : "The learner writes an answer",
          icon: MessageSquareText,
        },
        QUESTION_OPTIONS.at(-1)!,
      ]
    : QUESTION_OPTIONS;

const INPUT =
  "mt-1.5 w-full rounded-lg border border-shell-border bg-shell-surface px-3 py-2 text-sm font-normal text-shell-ink outline-none transition-colors placeholder:text-shell-muted focus:border-primary focus:ring-2 focus:ring-primary/15";
const LABEL = "block text-ui font-medium text-shell-secondary";
const SMALL_SELECT =
  "h-9 rounded-lg border border-shell-border bg-shell-surface px-2.5 text-xs text-shell-ink outline-none focus:border-primary";
const ICON_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-shell-subtle hover:text-shell-ink disabled:pointer-events-none disabled:opacity-30";

// Instruction lines carry no marks and are not numbered.
const isGradable = (question: InlineQuestion) => question.type !== "INSTRUCTION";
const questionMarks = (question: InlineQuestion) => numberOrUndefined(question.marks) ?? 1;
const sectionMarks = (section: SectionDraft) =>
  numberOrUndefined(section.marks) ??
  section.questions.filter(isGradable).reduce((total, question) => total + questionMarks(question), 0);
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
/** e.g. "5 Dec 2026, 14:32" in the viewer's own time zone. */
const formatWhen = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });


const ConfigEditor = ({ type, config, onChange, questionText }: { type: QuestionType; config: any; onChange: (config: any) => void; questionText?: string }) => {
  switch (type) {
    case "MCQ":
      return <MCQConfigUI config={config} onChange={onChange} />;
    case "TRUE_FALSE":
      return <TrueFalseConfigUI config={config} onChange={onChange} />;
    case "GAP_FILL":
      return <GapFillConfigUI config={config} onChange={onChange} />;
    case "WORD_BOX_MATCH":
      return <WordBoxMatchConfigUI config={config} onChange={onChange} />;
    case "MATCHING":
      return <MatchingConfigUI config={config} onChange={onChange} />;
    case "ORDERING":
      return <OrderingConfigUI config={config} onChange={onChange} />;
    case "QUESTION_ANSWER":
      return <QuestionAnswerConfigUI questionText={questionText} config={config} onChange={onChange} />;
    default:
      return null;
  }
};

const QuestionAudio = ({ question, generating, onGenerate, label }: { question: InlineQuestion; generating: boolean; onGenerate: () => void; label: string }) => (
  <div className="flex flex-wrap items-center gap-3">
    <button
      type="button"
      onClick={onGenerate}
      disabled={generating}
      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-shell-border bg-shell-surface px-2.5 text-xs font-medium text-shell-ink hover:bg-shell-subtle disabled:opacity-50"
    >
      {generating ? <Loader2 size={13} className="animate-spin" /> : <Volume2 size={13} />}
      {question.config?.audioUrl ? `Regenerate ${label}` : `Generate ${label}`}
    </button>
    {question.config?.audioUrl && <AudioPlayer src={question.config.audioUrl} className="max-w-[260px]" />}
  </div>
);

/** Same shape as a mock card in the list, shown while the list loads. */
const MockCardSkeleton = () => {
  const bar = "bg-shell-ink/10 motion-reduce:animate-none";
  return (
    <div className="flex flex-col rounded-xl border border-shell-border bg-shell-surface">
      <div className="p-4">
        <div className="flex gap-2">
          <Skeleton className={cn(bar, "h-5 w-16")} />
          <Skeleton className={cn(bar, "h-5 w-14")} />
        </div>
        <Skeleton className={cn(bar, "mt-2.5 h-5 w-3/4")} />
        <Skeleton className={cn(bar, "mt-2 h-3.5 w-full")} />
        <div className="mt-3 flex gap-2">
          {[64, 72, 64, 76].map((width, index) => (
            <Skeleton key={index} className={bar + " h-7"} style={{ width }} />
          ))}
        </div>
        <Skeleton className={cn(bar, "mt-3 h-3.5 w-56")} />
        <Skeleton className={cn(bar, "mt-1.5 h-3.5 w-36")} />
      </div>
      <div className="flex items-center justify-between border-t border-shell-border px-4 py-2.5">
        <Skeleton className={cn(bar, "h-8 w-8")} />
        <div className="flex gap-2">
          {[60, 84, 80].map((width, index) => (
            <Skeleton key={index} className={bar + " h-8"} style={{ width }} />
          ))}
        </div>
      </div>
    </div>
  );
};

const QuestionCard = ({
  question,
  number,
  skill,
  expanded,
  generating,
  dragHandleProps,
  onToggle,
  onChange,
  onRemove,
  onGenerateAudio,
  level,
}: {
  level: MockLevel;
  question: InlineQuestion;
  number: number | null;
  skill: MockSkill;
  expanded: boolean;
  generating: boolean;
  dragHandleProps: DraggableProvidedDragHandleProps | null | undefined;
  onToggle: () => void;
  onChange: (patch: Partial<InlineQuestion>) => void;
  onRemove: () => void;
  onGenerateAudio: () => void;
}) => {
  const meta = optionsFor(skill).find((option) => option.type === question.type) ?? QUESTION_OPTIONS.find((option) => option.type === question.type);
  const Icon = meta?.icon ?? ListChecks;
  const gradable = isGradable(question);
  const text = question.content.trim();
  const setConfig = (patch: Record<string, any>) => onChange({ config: { ...question.config, ...patch } });

  return (
    <div className={cn("rounded-xl border bg-shell-surface transition-shadow", expanded ? "border-primary/30 shadow-sm" : "border-shell-border")}>
      <div className="flex items-center gap-1 py-1.5 pl-1 pr-1.5">
        <span
          {...dragHandleProps}
          aria-label="Drag to reorder"
          className="flex h-9 w-7 shrink-0 cursor-grab items-center justify-center rounded-md text-shell-muted hover:text-shell-ink active:cursor-grabbing"
        >
          <GripVertical size={16} strokeWidth={1.75} />
        </span>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-1.5 py-1 text-left"
        >
          <span className="font-figure w-5 shrink-0 text-xs font-semibold text-shell-muted">{number ?? "–"}</span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-shell-subtle text-shell-secondary">
            <Icon size={15} strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-overline font-medium text-shell-muted">{meta?.label ?? question.type}</span>
            <span className={cn("block truncate text-ui", text ? "text-shell-ink" : "italic text-shell-muted")}>
              {text || (gradable ? "No question text yet" : "No instruction text yet")}
            </span>
          </span>
          {gradable && (
            <span className="hidden shrink-0 rounded-md bg-shell-subtle px-2 py-0.5 text-xs text-shell-secondary sm:inline">
              <span className="font-figure">{questionMarks(question)}</span> {questionMarks(question) === 1 ? "mark" : "marks"}
            </span>
          )}
          <ChevronDown size={16} className={cn("shrink-0 text-shell-muted transition-transform", expanded && "rotate-180")} />
        </button>
        <button type="button" onClick={onRemove} className={cn(ICON_BUTTON, "hover:bg-rose-500/10 hover:text-rose-600")} aria-label="Delete question">
          <Trash2 size={15} strokeWidth={1.75} />
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 border-t border-shell-border px-4 pb-4 pt-3.5">
          <div className={cn("grid gap-3", gradable && "sm:grid-cols-[1fr_6rem]")}>
            <label className={LABEL}>
              {!gradable ? "Instruction text" : skill === "SPEAKING" ? "Examiner's question" : skill === "WRITING" ? "Task instructions" : "Question"}
              <textarea
                value={question.content}
                rows={2}
                autoFocus={!question.content}
                onChange={(event) => onChange({ content: event.target.value })}
                placeholder={gradable ? "What should the learner answer?" : "e.g. Part 1: Notices. Read each notice and choose the answer."}
                className={INPUT}
              />
            </label>
            {gradable && (
              <label className={LABEL}>
                Marks
                <input
                  type="number"
                  min={1}
                  value={question.marks}
                  onChange={(event) => onChange({ marks: event.target.value })}
                  className={cn(INPUT, "font-figure")}
                />
              </label>
            )}
          </div>

          {skill === "LISTENING" && gradable && (
            <label className={LABEL}>
              Skill tested
              <select
                value={question.config?.skillCode ?? ""}
                onChange={(event) => setConfig({ skillCode: event.target.value || undefined })}
                className={INPUT}
              >
                <option value="">Not tagged</option>
                {LISTENING_SKILLS[level].map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.code} · {item.skill}
                  </option>
                ))}
              </select>
            </label>
          )}

          {skill === "LISTENING" && gradable && (
            <div className="space-y-2.5 rounded-lg bg-violet-500/5 px-3 py-3">
              <label className={LABEL}>
                Short recording for this question (optional)
                <textarea
                  value={question.config?.audioScript ?? ""}
                  rows={2}
                  onChange={(event) => setConfig({ audioScript: event.target.value })}
                  placeholder={"1–2 lines. For a conversation, start each turn with a name, e.g.\nMan: Is the bus at ten?\nWoman: No, at ten fifteen."}
                  className={INPUT}
                />
              </label>
              <QuestionAudio question={question} generating={generating} onGenerate={onGenerateAudio} label="audio" />
              <p className="text-xs text-shell-muted">
                Learners hear only this recording, as many times as the section says; the question stays on screen. Made when you save; not used when the section has its own recording.
              </p>
            </div>
          )}

          {skill === "SPEAKING" && gradable && (
            <div className="space-y-3 rounded-lg bg-amber-500/5 px-3 py-3">
              <label className={LABEL}>
                Your task (one point per line)
                <textarea
                  value={question.config?.taskPoints ?? ""}
                  rows={3}
                  onChange={(event) => setConfig({ taskPoints: event.target.value })}
                  placeholder={"Say where you live\nSay what you like about it"}
                  className={INPUT}
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className={LABEL}>
                  Preparation (seconds)
                  <input type="number" min={0} value={question.config?.prepSeconds ?? ""} placeholder="3" onChange={(event) => setConfig({ prepSeconds: numberOrUndefined(event.target.value) })} className={cn(INPUT, "font-figure")} />
                </label>
                <label className={LABEL}>
                  Speaking time (seconds)
                  <input type="number" min={5} value={question.config?.speakSeconds ?? ""} placeholder="60" onChange={(event) => setConfig({ speakSeconds: numberOrUndefined(event.target.value) })} className={cn(INPUT, "font-figure")} />
                </label>
              </div>
              <QuestionAudio question={question} generating={generating} onGenerate={onGenerateAudio} label="examiner audio" />
              <p className="text-xs text-shell-muted">The examiner reads the question, then a countdown runs and recording starts on its own.</p>
            </div>
          )}

          {skill === "WRITING" && gradable && (
            <div className="space-y-3 rounded-lg bg-sky-500/5 px-3 py-3">
              <label className="flex items-center gap-2 text-ui font-medium text-shell-ink">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={question.config?.formFields != null}
                  onChange={(event) =>
                    setConfig(
                      event.target.checked
                        ? { formFields: "First name\nSurname\nDate of birth\nWhy do you want to join? (one sentence)", taskType: question.config?.taskType || "Form" }
                        : { formFields: undefined },
                    )
                  }
                />
                This task is a form to fill in
              </label>
              {question.config?.formFields != null ? (
                <>
                  <label className={LABEL}>
                    Form fields (one per line)
                    <textarea
                      value={question.config.formFields}
                      rows={4}
                      onChange={(event) => setConfig({ formFields: event.target.value })}
                      className={INPUT}
                    />
                  </label>
                  <p className="text-xs text-shell-muted">
                    One field per line. Choices: <span className="font-medium">Title: Mr / Mrs / Ms</span>. A field named Signature shows a signature box.
                  </p>
                </>
              ) : (
                <>
                  <label className={LABEL}>
                    Task type
                    <select
                      value={question.config?.taskType ?? ""}
                      onChange={(event) => setConfig({ taskType: event.target.value || undefined })}
                      className={INPUT}
                    >
                      <option value="">Choose…</option>
                      {WRITING_TASK_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                      {question.config?.taskType &&
                        !WRITING_TASK_TYPES.some((type) => type.value === question.config.taskType) && (
                          <option value={question.config.taskType}>{question.config.taskType}</option>
                        )}
                    </select>
                  </label>

                  {question.config?.taskType === "list" ? (
                    <label className={LABEL}>
                      Number of items
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={question.config?.listCount ?? 5}
                        onChange={(event) => setConfig({ listCount: numberOrUndefined(event.target.value) ?? 5 })}
                        className={cn(INPUT, "font-figure")}
                      />
                    </label>
                  ) : question.config?.taskType === "proofread" ? (
                    <div className="grid gap-3">
                      <label className={LABEL}>
                        Text with mistakes
                        <textarea
                          value={question.config?.proofText ?? ""}
                          rows={4}
                          onChange={(event) => setConfig({ proofText: event.target.value || undefined })}
                          placeholder="I recieve the letter yesterday…"
                          className={INPUT}
                        />
                      </label>
                      <label className={LABEL}>
                        Corrections (one per line: wrong -&gt; right)
                        <textarea
                          value={question.config?.corrections ?? ""}
                          rows={4}
                          onChange={(event) => setConfig({ corrections: event.target.value || undefined })}
                          placeholder={"recieve -> receive\nteh -> the"}
                          className={INPUT}
                        />
                        <span className="mt-1 block text-[11px] font-normal text-shell-muted">
                          Write the exact text, including capitals. If the word appears more than once, include a word next to it, e.g. they is -&gt; they are.
                        </span>
                      </label>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className={LABEL}>
                        Minimum words
                        <input type="number" min={0} value={question.config?.targetMin ?? ""} placeholder="40" onChange={(event) => setConfig({ targetMin: numberOrUndefined(event.target.value) })} className={cn(INPUT, "font-figure")} />
                      </label>
                      <label className={LABEL}>
                        Word limit
                        <input type="number" min={1} value={question.config?.wordLimit ?? ""} placeholder="72" onChange={(event) => setConfig({ wordLimit: numberOrUndefined(event.target.value) })} className={cn(INPUT, "font-figure")} />
                      </label>
                      <p className="text-xs text-shell-muted sm:col-span-2">Learners can only move on once they reach the minimum.</p>
                    </div>
                  )}
                </>
              )}
              <div className="grid gap-3 border-t border-shell-border pt-3 sm:grid-cols-[1fr_14rem]">
                <label className={LABEL}>
                  Text to reply to (optional)
                  <textarea
                    value={question.config?.sourceText ?? ""}
                    rows={3}
                    onChange={(event) => setConfig({ sourceText: event.target.value || undefined })}
                    placeholder="e.g. the advert, email or notice the learner answers"
                    className={INPUT}
                  />
                </label>
                <label className={LABEL}>
                  Picture link (optional)
                  <input
                    value={question.config?.sourceImage ?? ""}
                    onChange={(event) => setConfig({ sourceImage: event.target.value.trim() || undefined })}
                    placeholder="https://…/advert.png"
                    className={INPUT}
                  />
                  {question.config?.sourceImage && (
                    <img src={question.config.sourceImage} alt="" className="mt-2 max-h-24 rounded border border-shell-border object-contain" />
                  )}
                </label>
              </div>
            </div>
          )}

          {!((skill === "SPEAKING" || skill === "WRITING") && question.type === "QUESTION_ANSWER") && (
            <ConfigEditor
              type={question.type}
              config={question.config}
              questionText={question.content}
              onChange={(config) => onChange({ config: { ...question.config, ...config } })}
            />
          )}
        </div>
      )}
    </div>
  );
};

const buildPreviewQuestions = (section: SectionDraft) =>
  section.questions.map((question, index) => ({
    id: question.key,
    type: question.type,
    order: index + 1,
    sectionId: section.key,
    config: {
      question: question.content,
      marks: numberOrUndefined(question.marks) ?? 1,
      ...question.config,
    },
  }));

const buildPreviewSections = (section: SectionDraft) => [
  {
    id: section.key,
    title: section.title,
    instruction: section.instructions || "",
    stimulusType: section.contextImage ? "IMAGE" : "RICH_TEXT",
    imageUrl: section.contextImage || undefined,
    content: section.context || "",
    audioUrl: section.audioUrl || undefined,
  },
];

// Reading-text picture: choose, drag in or paste an image. It stays in the browser until the mock is saved.
function ReadingPicture({ url, onChange, keep }: { url: string; onChange: (url: string) => void; keep: (file: File) => string }) {
  const [dragging, setDragging] = useState(false);

  const upload = (file?: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type)) return toast.error("Use a JPG, PNG, GIF or WebP picture.");
    if (file.size > 5 * 1024 * 1024) return toast.error("That picture is over 5 MB. Use a smaller one.");
    onChange(keep(file));
  };

  if (url)
    return (
      <div className="mt-1.5 flex items-start gap-3 rounded-lg border border-shell-border bg-shell-surface p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt="Reading text picture" className="max-h-48 max-w-[60%] rounded-md object-contain" />
        <div className="flex flex-col gap-1.5">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-shell-border px-2.5 text-xs font-medium text-shell-ink hover:bg-shell-subtle">
            <ImagePlus size={13} /> Replace
            <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
          </label>
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-shell-border px-2.5 text-xs font-medium text-shell-secondary hover:bg-rose-500/10 hover:text-rose-600"
          >
            <Trash2 size={13} /> Remove
          </button>
        </div>
      </div>
    );

  return (
    <label
      tabIndex={0}
      onPaste={(event) => {
        const file = Array.from(event.clipboardData.files).find((item) => item.type.startsWith("image/"));
        if (file) {
          event.preventDefault();
          void upload(file);
        }
      }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        void upload(event.dataTransfer.files[0]);
      }}
      className={cn(
        "mt-1.5 flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-5 text-center outline-none transition-colors focus-visible:border-primary",
        dragging ? "border-primary bg-primary/5" : "border-shell-border bg-shell-surface hover:border-primary/40",
      )}
    >
      <ImagePlus size={18} className="text-shell-muted" />
      <span className="text-xs font-medium text-shell-ink">Choose a picture, drag it here, or click and paste</span>
      <span className="text-xs text-shell-muted">A poster, sign, menu or timetable. JPG, PNG, GIF or WebP, up to 5 MB.</span>
      <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
    </label>
  );
}

// Stable empty list, so effects that depend on `mocks` don't re-run every render before data arrives.
const NO_MOCKS: MockTest[] = [];

export default function MockTestBuilder() {
  const queryClient = useQueryClient();
  const { data: mocks = NO_MOCKS, isLoading: loading, isError: loadError, refetch } = useGetMockTests();
  const setMocks = (update: (current: MockTest[]) => MockTest[]) =>
    queryClient.setQueryData<MockTest[]>(MOCK_TESTS_KEY, (current = []) => update(current));
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [builder, setBuilder] = useState<BuilderState | null>(null);
  const currentBuilder = builder;
  const [previewSection, setPreviewSection] = useState<SectionDraft | null>(null);
  const [previewTest, setPreviewTest] = useState(false);
  const [listPreview, setListPreview] = useState<BuilderState | null>(null);
  const [previewResult, setPreviewResult] = useState<MockAttemptPayload | null>(null);
  const [speechFor, setSpeechFor] = useState<string | null>(null);
  // What Save is doing right now (shown in a popup), or null when not saving.
  const [saveStep, setSaveStep] = useState<string | null>(null);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [focusSection, setFocusSection] = useState<string | null>(null);
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [snapshot, setSnapshot] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // The open mock lives in the URL (?mockId=new or ?mockId=<id>) so a refresh reopens it.
  const mockId = searchParams.get("mockId");

  const load = async () => {
    await refetch();
  };

  useEffect(() => {
    if (loadError) toast.error("Could not load mock tests. Check that the backend migration is applied.");
  }, [loadError]);

  const editing = Boolean(builder?.id);
  const completedSkills = useMemo(
    () => new Set(builder?.sections.map((section) => section.skill) ?? []),
    [builder],
  );

  const dirty = useMemo(() => (builder ? JSON.stringify(builder) !== snapshot : false), [builder, snapshot]);

  // Warn before a refresh or tab close throws away unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const toggleExpanded = (key: string) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const updateBuilder = (patch: Partial<BuilderState>) =>
    setBuilder((current) => (current ? { ...current, ...patch } : current));

  const updateSection = (key: string, patch: Partial<SectionDraft>) =>
    setBuilder((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.key === key ? { ...section, ...patch } : section,
            ),
          }
        : current,
    );

  const scrollToSection = (key: string) => {
    setHighlightedSection(key);
    document
      .getElementById(`mock-section-${key}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(
      () => setHighlightedSection((current) => (current === key ? null : current)),
      1600,
    );
  };

  const addSection = (skill: MockSkill) => {
    if (!builder) return;
    const section = blankSection(skill, builder.sections.filter((s) => s.skill === skill).length);
    setBuilder((current) => {
      if (!current) return current;
      const sections = [...current.sections];
      const sameSkill = sections
        .map((item, index) => (item.skill === skill ? index : -1))
        .filter((index) => index >= 0);
      let insertAt: number;
      if (sameSkill.length) {
        insertAt = sameSkill[sameSkill.length - 1] + 1;
      } else {
        const skillIndex = SKILLS.indexOf(skill);
        const next = sections.findIndex((item) => SKILLS.indexOf(item.skill) > skillIndex);
        insertAt = next < 0 ? sections.length : next;
      }
      sections.splice(insertAt, 0, section);
      return { ...current, sections };
    });
    setFocusSection(section.key);
    setAddMenuOpen(false);
    return section.key;
  };

  const removeSection = async (section: SectionDraft) => {
    if (
      section.questions.length > 0 &&
      !(await confirmDialog({
        title: `Delete "${section.title || "this section"}"?`,
        description: `Its ${plural(section.questions.length, "question")} will be deleted too.`,
        confirmLabel: "Delete",
        destructive: true,
      }))
    )
      return;
    removeSectionByKey(section.key);
  };

  const removeSectionByKey = (key: string) =>
    setBuilder((current) =>
      current ? { ...current, sections: current.sections.filter((s) => s.key !== key) } : current,
    );

  const addInlineQuestion = (sectionKey: string, type: QuestionType) => {
    const key = uid();
    // Bring the new question into view once it has rendered.
    window.setTimeout(
      () => document.getElementById(`mock-question-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
      50,
    );
    setExpanded((current) => new Set(current).add(key));
    setFocusSection(sectionKey);
    setBuilder((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.key === sectionKey
                ? {
                    ...section,
                    questions: [
                      ...section.questions,
                      {
                        key,
                        type,
                        content: "",
                        marks: "1",
                        // Listening answers are marked for meaning, not spelling.
                        config: section.skill === "LISTENING" && type === "QUESTION_ANSWER" ? { ignoreSpelling: true } : {},
                      },
                    ],
                  }
                : section,
            ),
          }
        : current,
    );
  };

  const onDragEnd = ({ source, destination, type }: DropResult) => {
    if (!destination || destination.droppableId !== source.droppableId || destination.index === source.index) return;
    if (type === "SECTION") {
      setBuilder((current) => {
        if (!current) return current;
        const sections = [...current.sections];
        const [moved] = sections.splice(source.index, 1);
        sections.splice(destination.index, 0, moved);
        return { ...current, sections };
      });
      return;
    }
    setBuilder((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) => {
              if (section.key !== source.droppableId) return section;
              const questions = [...section.questions];
              const [moved] = questions.splice(source.index, 1);
              questions.splice(destination.index, 0, moved);
              return { ...section, questions };
            }),
          }
        : current,
    );
  };

  const updateInlineQuestion = (
    sectionKey: string,
    questionKey: string,
    patch: Partial<InlineQuestion>,
  ) =>
    setBuilder((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.key === sectionKey
                ? {
                    ...section,
                    questions: section.questions.map((question) =>
                      question.key === questionKey
                        ? { ...question, ...patch }
                        : question,
                    ),
                  }
                : section,
            ),
          }
        : current,
    );

  const removeInlineQuestion = async (sectionKey: string, questionKey: string) => {
    const question = builder?.sections.find((s) => s.key === sectionKey)?.questions.find((q) => q.key === questionKey);
    if (question?.content.trim() && !(await confirmDialog({ title: "Delete this question?", confirmLabel: "Delete", destructive: true }))) return;
    removeInlineQuestionNow(sectionKey, questionKey);
  };

  const removeInlineQuestionNow = (sectionKey: string, questionKey: string) =>
    setBuilder((current) =>
      current
        ? {
            ...current,
            sections: current.sections.map((section) =>
              section.key === sectionKey
                ? {
                    ...section,
                    questions: section.questions.filter(
                      (question) => question.key !== questionKey,
                    ),
                  }
                : section,
            ),
          }
        : current,
    );

  // Generated audio and chosen pictures stay in the browser (blob: URLs) until Save uploads them.
  const draftFiles = useRef(new Map<string, Blob>());
  const keepDraftFile = (file: Blob) => {
    const url = URL.createObjectURL(file);
    draftFiles.current.set(url, file);
    return url;
  };

  const uploadDraftAudio = async (draft: BuilderState): Promise<BuilderState> => {
    const uploaded = new Map<string, string>();
    const saved = async (url: string) => {
      if (!url.startsWith("blob:")) return url;
      const file = draftFiles.current.get(url);
      if (!file) throw new Error("Some audio or a picture is no longer available. Add it again, then save.");
      if (!uploaded.has(url)) {
        setSaveStep("Uploading audio and pictures…");
        uploaded.set(url, (file instanceof File ? await uploadMockImage(file) : await uploadMockAudio(file)).url);
      }
      return uploaded.get(url)!;
    };
    const sections: SectionDraft[] = [];
    for (const section of draft.sections) {
      const questions: InlineQuestion[] = [];
      for (const question of section.questions) {
        questions.push(
          question.config?.audioUrl
            ? { ...question, config: { ...question.config, audioUrl: await saved(question.config.audioUrl) } }
            : question,
        );
      }
      sections.push({
        ...section,
        audioUrl: section.audioUrl && (await saved(section.audioUrl)),
        contextImage: section.contextImage && (await saved(section.contextImage)),
        questions,
      });
    }
    return { ...draft, sections };
  };

  const makeListeningAudio = (section: SectionDraft) => {
    const script = section.audioScript.trim();
    const dialogue = parseDialogue(script);
    const speed = Number(section.speechSpeed ?? "1");
    return dialogue
      ? generateDraftDialogue(dialogue.turns.map((turn) => ({ text: turn.text, voice: sectionVoices(section)[turn.speaker] })), speed, "normal")
      : generateDraftSpeech(script, sectionVoices(section)[""], speed, "normal");
  };

  // Per-question audio uses the section's single-speaker voice.
  const questionVoice = (section: SectionDraft) => section.speakerVoices?.[""] ?? womenOf(sectionEngine(section), sectionAccent(section))[0];
  const makeQuestionAudio = (section: SectionDraft, text: string) =>
    generateDraftSpeech(text, questionVoice(section), Number(section.speechSpeed ?? "1"), "normal");

  /** A listening question's own audio is only its short script (the owner: no question number, no question read out). */
  const questionTurns = (section: SectionDraft, question: InlineQuestion) => {
    const clip = question.config?.audioScript?.trim();
    if (!clip) return [];
    const dialogue = parseDialogue(clip);
    if (!dialogue) return [{ text: clip, voice: questionVoice(section) }];
    const voices = defaultSpeakerVoices(dialogue.speakers, sectionEngine(section), sectionAccent(section));
    return dialogue.turns.map((turn) => ({ text: turn.text, voice: voices[turn.speaker] }));
  };
  // What the audio was made from; when it changes (new script, voice or speed), save makes it again.
  const questionAudioKey = (section: SectionDraft, question: InlineQuestion) =>
    JSON.stringify({ turns: questionTurns(section, question), speed: section.speechSpeed ?? "1" });
  // Questions get their own audio only when the section has no recording of its own (the player then ignores question audio).
  const usesQuestionAudio = (section: SectionDraft) => section.skill === "LISTENING" && !section.audioScript.trim() && !section.audioUrl.trim();
  const makeListeningQuestionAudio = async (section: SectionDraft, question: InlineQuestion) => ({
    audioUrl: keepDraftFile(await generateDraftDialogue(questionTurns(section, question), Number(section.speechSpeed ?? "1"), "normal")),
    audioFor: questionAudioKey(section, question),
    audioVoice: questionVoice(section),
    audioModelRevision: undefined,
  });

  /** On save: listening scripts that have no audio yet get it made now, with the section's voice settings. */
  const fillMissingAudio = async (draft: BuilderState): Promise<BuilderState> => {
    const sections: SectionDraft[] = [];
    for (const section of draft.sections) {
      if (section.skill !== "LISTENING") {
        sections.push(section);
        continue;
      }
      let audioUrl = section.audioUrl;
      if (!audioUrl.trim() && section.audioScript.trim()) {
        setSaveStep(`Making the audio for "${section.title.trim() || "Listening"}"…`);
        try {
          audioUrl = keepDraftFile(await makeListeningAudio(section));
        } catch {
          throw new Error(`Could not make the audio for "${section.title.trim() || "Listening"}". Check the TTS service, then save again.`);
        }
      }
      const questions: InlineQuestion[] = [];
      for (const question of section.questions) {
        const config = question.config ?? {};
        // Made by this builder before (audioFor) and now out of date, or missing; audio a teacher made another way is kept.
        const stale = config.audioFor ? config.audioFor !== questionAudioKey(section, question) : !config.audioUrl;
        if (!isGradable(question) || !usesQuestionAudio(section) || !stale) {
          questions.push(question);
          continue;
        }
        if (!questionTurns(section, question).length) {
          // Its script was cleared: drop the audio this builder made for it.
          questions.push({ ...question, config: { ...config, audioUrl: undefined, audioFor: undefined, audioVoice: undefined } });
          continue;
        }
        const index = section.questions.filter(isGradable).indexOf(question);
        setSaveStep(`Making the audio for question ${index + 1} in "${section.title.trim() || "Listening"}"…`);
        try {
          questions.push({ ...question, config: { ...config, ...(await makeListeningQuestionAudio(section, question)) } });
        } catch {
          throw new Error(`Could not make the audio for question ${index + 1}. Check the TTS service, then save again.`);
        }
      }
      sections.push({ ...section, audioUrl, questions });
    }
    return { ...draft, sections };
  };

  const generateListeningAudio = async (section: SectionDraft) => {
    if (!section.audioScript.trim()) return toast.error("Add a script first, then generate the audio.");
    setSpeechFor(section.key);
    try {
      const audio = await makeListeningAudio(section);
      updateSection(section.key, { audioUrl: keepDraftFile(audio) });
      toast.success("Audio generated. It's uploaded when you save.");
    } catch {
      toast.error("Could not generate speech. Check the TTS service.");
    } finally {
      setSpeechFor(null);
    }
  };

  const generateQuestionAudio = async (section: SectionDraft, question: InlineQuestion) => {
    const text = question.content.trim();
    if (section.skill !== "LISTENING" && !text) return toast.error("Add the text to read aloud first.");
    if (section.skill === "LISTENING" && !questionTurns(section, question).length) return toast.error("Write the short recording first.");
    setSpeechFor(question.key);
    try {
      const made =
        section.skill === "LISTENING"
          ? await makeListeningQuestionAudio(section, question)
          : { audioUrl: keepDraftFile(await makeQuestionAudio(section, text)), audioVoice: questionVoice(section), audioModelRevision: undefined };
      updateInlineQuestion(section.key, question.key, { config: { ...question.config, ...made } });
      toast.success("Question audio generated. It's uploaded when you save.");
    } catch {
      toast.error("Could not generate speech. Check the TTS service.");
    } finally {
      setSpeechFor(null);
    }
  };

  const buildPayload = (builder = currentBuilder): MockTestPayload | null => {
    if (!builder) return null;
    if (!builder.title.trim()) {
      toast.error("Give this mock test a title.");
      return null;
    }
    const duration = Number(builder.durationMinutes);
    if (!Number.isFinite(duration) || duration < 10 || duration > 300) {
      toast.error("Set a total duration between 10 and 300 minutes.");
      return null;
    }
    if (!builder.sections.length) {
      toast.error("Add at least one section.");
      return null;
    }
    const ordered = SKILLS.flatMap((skill) => builder.sections.filter((section) => section.skill === skill));
    for (const section of ordered) {
      if (!section.title.trim()) {
        toast.error("Every section needs a title.");
        return null;
      }
      if (section.questions.length === 0) {
        toast.error(`Add at least one question to the ${SKILL_META[section.skill].label.toLowerCase()} section.`);
        return null;
      }
    }

    return {
      title: builder.title.trim(),
      description: builder.description.trim() || undefined,
      entryType: builder.entryType,
      awardingBody: builder.awardingBody || undefined,
      durationMinutes: duration,
      passMark: numberOrUndefined(builder.passMark),
      sections: ordered.map((section) => {
        const hasContext = Boolean(
          section.context.trim() || section.contextImage.trim(),
        );
        return {
          skill: section.skill,
          title: section.title.trim(),
          instructions: section.instructions.trim() || undefined,
          timeLimit: numberOrUndefined(section.timeLimit),
          marks: numberOrUndefined(section.marks),
          content: {
            mode: "INLINE",
            ...(hasContext
              ? {
                  context: {
                    content: section.context,
                    ...(section.contextImage.trim()
                      ? { imageUrl: section.contextImage.trim() }
                      : {}),
                  },
                }
              : {}),
            ...(section.skill === "LISTENING" && section.audioUrl.trim()
              ? { audioUrl: section.audioUrl.trim() }
              : {}),
            ...(section.skill === "LISTENING"
              ? {
                  audioScript: section.audioScript.trim() || undefined,
                  speakerVoices: section.speakerVoices,
                  speechSpeed: numberOrUndefined(section.speechSpeed ?? ""),
                  plays: numberOrUndefined(section.plays) ?? defaultPlays(builder.entryType),
                  readSeconds: numberOrUndefined(section.readSeconds) ?? DEFAULT_READ_SECONDS,
                }
              : {}),
            questions: section.questions.map((question, index) => ({
              id: question.key,
              type: question.type,
              order: index + 1,
              config: {
                question: question.content,
                marks: numberOrUndefined(question.marks) ?? 1,
                ...question.config,
              },
            })),
          },
        };
      }),
    };
  };

  const save = async (): Promise<MockTest | null> => {
    if (!builder || !buildPayload()) return null;
    setSaving(true);
    setSaveStep("Saving the mock test…");
    try {
      const withAudio = await fillMissingAudio(builder);
      // Keep newly made audio in the tab even if the upload or save below fails.
      setBuilder(withAudio);
      const payload = buildPayload(await uploadDraftAudio(withAudio))!;
      setSaveStep("Saving the mock test…");
      const saved = builder.id
        ? await updateMockTest(builder.id, payload)
        : await createMockTest(payload);
      setBuilder(mockToBuilder(saved));
      setSnapshot(JSON.stringify(mockToBuilder(saved)));
      if (!builder.id) router.replace(`${pathname}?mockId=${saved.id}`, { scroll: false });
      setMocks((current) => {
        const next = current.filter((mock) => mock.id !== saved.id);
        return [saved, ...next];
      });
      toast.success(builder.id ? "Mock test draft updated." : "Mock test draft created.");
      return saved;
    } catch (error: any) {
      const message = error?.response?.data?.message ?? error?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message || "Could not save this mock test.");
      return null;
    } finally {
      setSaving(false);
      setSaveStep(null);
    }
  };

  const publish = async () => {
    const missing = SKILLS.filter((skill) => !completedSkills.has(skill));
    if (missing.length) {
      toast.error(`Add ${missing.map((skill) => SKILL_META[skill].label.toLowerCase()).join(", ")} before publishing.`);
      return;
    }
    setPublishing(true);
    try {
      const saved = await save();
      if (!saved) return;
      setSaveStep("Publishing…");
      const published = await publishMockTest(saved.id);
      setBuilder(mockToBuilder(published));
      setSnapshot(JSON.stringify(mockToBuilder(published)));
      setMocks((current) => [published, ...current.filter((mock) => mock.id !== published.id)]);
      toast.success("Mock test published — students can now take it.");
    } catch (error: any) {
      const message = error?.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message || "Could not publish this mock test.");
    } finally {
      setPublishing(false);
      setSaveStep(null);
    }
  };

  const errorText = (error: any, fallback: string) => {
    const message = error?.response?.data?.message;
    return Array.isArray(message) ? message.join(" ") : message || fallback;
  };

  const removeMock = async (mock: MockTest) => {
    const ok = await confirmDialog({
      title: `Delete "${mock.title}"?`,
      description: "This can't be undone. Its questions, recordings and pictures are deleted too.",
      confirmLabel: "Delete",
      destructive: true,
      // Runs while the dialog shows a spinner; the dialog, the card and the toast then all change together.
      onConfirm: async () => {
        try {
          await deleteMockTest(mock.id);
        } catch (error) {
          toast.error(errorText(error, "Could not delete this mock test."));
          throw error;
        }
        setMocks((current) => current.filter((item) => item.id !== mock.id));
      },
    });
    if (ok) toast.success("Mock test deleted.");
  };

  // Published mocks go back to draft first, so learners never see a half-edited test.
  const editPublished = async (mock: MockTest) => {
    const ok = await confirmDialog({
      title: `Edit "${mock.title}"?`,
      description: "It goes back to draft, so learners can't see it until you publish it again.",
      confirmLabel: "Edit",
    });
    if (!ok) return;
    try {
      const draft = await unpublishMockTest(mock.id);
      setMocks((current) => current.map((item) => (item.id === draft.id ? draft : item)));
      openEdit(draft);
    } catch (error) {
      toast.error(errorText(error, "Could not move this mock test back to draft."));
    }
  };

  const openBuilder = (next: BuilderState) => {
    setBuilder(next);
    setSnapshot(JSON.stringify(next));
    setFocusSection(null);
    setExpanded(new Set());
  };
  // The full learner preview of a mock, used by the builder and by the Preview button on each list card.
  const testPreview = (draft: BuilderState, close: () => void) => {
    const sections = SKILLS.flatMap((skill) => draft.sections.filter((section) => section.skill === skill)).map((section) => ({
      id: section.key,
      skill: section.skill,
      title: section.title,
      instructions: section.instructions,
      timeLimit: numberOrUndefined(section.timeLimit),
      context: section.context.trim() || section.contextImage.trim() ? { content: section.context, imageUrl: section.contextImage || undefined } : null,
      audioUrl: section.audioUrl || undefined,
      plays: numberOrUndefined(section.plays) ?? defaultPlays(draft.entryType),
      readSeconds: numberOrUndefined(section.readSeconds) ?? DEFAULT_READ_SECONDS,
      questions: buildPreviewQuestions(section),
    }));
    const exit = () => {
      setPreviewResult(null);
      close();
    };
    if (previewResult) {
      return (
        <div role="dialog" aria-modal="true" aria-label="Preview results" className="app-shell fixed inset-0 z-50 overflow-y-auto bg-shell-canvas">
          <ResultView attempt={previewResult} preview onBack={exit} />
        </div>
      );
    }
    return (
      <div role="dialog" aria-modal="true" aria-label="Test preview" className="app-shell fixed inset-0 z-50 overflow-y-auto bg-shell-canvas">
        <MockExam
          preview
          title={draft.title.trim() || "Untitled mock test"}
          durationMinutes={numberOrUndefined(draft.durationMinutes) ?? 60}
          sections={sections}
          onRecording={async () => {}}
          onSubmit={close}
          onPreviewFinish={async (answers) => {
            try {
              const result = await previewMockResult({
                title: draft.title.trim() || "Untitled mock test",
                passMark: numberOrUndefined(draft.passMark),
                sections: sections.map(({ id, skill, title, questions }) => ({ id, skill, title, questions })),
                answers,
              });
              setPreviewResult(result);
            } catch {
              toast.error("Could not mark the preview. Try again.");
            }
          }}
          onExit={exit}
        />
      </div>
    );
  };

  const openNew = () => router.push(`${pathname}?mockId=new`);
  const openEdit = (mock: MockTest) => router.push(`${pathname}?mockId=${mock.id}`);
  const confirmLeave = () =>
    confirmDialog({
      title: "Leave without saving?",
      description: "Your changes to this mock test will be lost.",
      confirmLabel: "Leave",
      cancelLabel: "Keep editing",
      destructive: true,
    });
  const closeBuilder = async () => {
    if (dirty && !(await confirmLeave())) return;
    setSnapshot(JSON.stringify(builder));
    router.push(pathname);
  };

  // Keep the open builder in step with the URL (button clicks, refresh, back and forward).
  useEffect(() => {
    if (!mockId) {
      if (!builder) return;
      // Browser back with unsaved work: return to the builder at once, then leave only if the admin confirms.
      if (dirty) {
        router.push(`${pathname}?mockId=${builder.id ?? "new"}`);
        void confirmLeave().then((ok) => {
          if (!ok) return;
          setSnapshot(JSON.stringify(builder));
          router.push(pathname);
        });
        return;
      }
      setBuilder(null);
      return;
    }
    if (mockId === "new") {
      if (!builder || builder.id) openBuilder(blankBuilder());
      return;
    }
    if (builder?.id === mockId || loading) return;
    const mock = mocks.find((item) => item.id === mockId);
    if (mock) openBuilder(mockToBuilder(mock));
    else {
      toast.error("That mock test could not be found.");
      router.replace(pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mockId, loading, mocks]);

  if (builder) {
    const sectionsFor = (skill: MockSkill) => builder.sections.filter((section) => section.skill === skill);
    const skillState = (skill: MockSkill): "missing" | "incomplete" | "done" => {
      const list = sectionsFor(skill);
      if (!list.length) return "missing";
      return list.some((section) => !section.questions.some(isGradable)) ? "incomplete" : "done";
    };
    const paletteTarget = builder.sections.find((section) => section.key === focusSection) ?? builder.sections.at(-1);
    const scrollToSkill = (skill: MockSkill) => {
      const first = sectionsFor(skill)[0];
      if (!first) addSection(skill);
      else {
        setFocusSection(first.key);
        scrollToSection(first.key);
      }
    };
    const sectionNumber = (section: SectionDraft) =>
      sectionsFor(section.skill).findIndex((item) => item.key === section.key) + 1;
    const totalMarks = builder.sections.reduce((total, section) => total + sectionMarks(section), 0);
    const totalTime = builder.sections.reduce((total, section) => total + (numberOrUndefined(section.timeLimit) ?? 0), 0);
    const duration = numberOrUndefined(builder.durationMinutes) ?? 0;
    const notReady = SKILLS.filter((skill) => skillState(skill) !== "done");
    const statusLabel = builder.status === "PUBLISHED" ? "Published" : builder.status === "ARCHIVED" ? "Archived" : "Draft";

    return (
      <div className="pb-10">
        {/* Sticky header: where you are, what's unsaved, and the two actions that matter. */}
        <div className="sticky -top-5 z-20 -mx-4 -mt-5 border-b border-shell-border bg-shell-surface/95 px-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-top-7 lg:-mx-8 lg:-mt-7 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 py-3.5">
            <button
              type="button"
              onClick={closeBuilder}
              aria-label="Back to mock tests"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-shell-border text-shell-secondary transition-colors hover:bg-shell-subtle hover:text-shell-ink"
            >
              <ArrowLeft size={17} strokeWidth={1.75} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-shell-muted">Mock tests / {editing ? "Edit" : "New mock test"}</p>
              <div className="flex min-w-0 items-center gap-2">
                <h1 className="truncate text-base font-semibold text-shell-ink sm:text-lg">
                  {builder.title.trim() || "Untitled mock test"}
                </h1>
                <span className="shrink-0 rounded-md bg-shell-subtle px-1.5 py-0.5 text-overline font-medium text-shell-secondary">
                  {statusLabel}
                </span>
              </div>
            </div>
            {dirty && <span className="hidden text-xs text-shell-muted sm:inline">Unsaved changes</span>}
            <button
              type="button"
              onClick={() => setPreviewTest(true)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-shell-border bg-shell-surface px-3.5 text-ui font-medium text-shell-ink transition-colors hover:bg-shell-subtle"
            >
              <Eye size={15} strokeWidth={1.75} />
              Preview test
            </button>
            <button
              type="button"
              onClick={() => void save()}
              disabled={saving || publishing}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-shell-border bg-shell-surface px-3.5 text-ui font-medium text-shell-ink transition-colors hover:bg-shell-subtle disabled:opacity-50"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} strokeWidth={1.75} />}
              Save draft
            </button>
            <button
              type="button"
              onClick={() => void publish()}
              disabled={saving || publishing}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-ui font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              {publishing ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} strokeWidth={1.75} />}
              Save &amp; publish
            </button>
          </div>

        </div>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
              <section className="overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
                <header className="border-b border-shell-border px-5 py-4">
                  <h2 className="text-sm font-semibold text-shell-ink">Test details</h2>
                  <p className="mt-0.5 text-xs text-shell-muted">Learners see the title, level and duration before they start.</p>
                </header>
                <div className="grid gap-5 p-5 md:grid-cols-2">
                  <label className={cn(LABEL, "md:col-span-2")}>
                    Title
                    <input
                      value={builder.title}
                      maxLength={160}
                      onChange={(event) => updateBuilder({ title: event.target.value })}
                      placeholder="e.g. Entry 1 Mock Exam — Everyday Life"
                      className={INPUT}
                    />
                  </label>
                  <label className={LABEL}>
                    Level
                    <select
                      value={builder.entryType}
                      onChange={(event) => updateBuilder({ entryType: event.target.value as MockLevel })}
                      className={INPUT}
                    >
                      {LEVELS.map((level) => (
                        <option key={level.id} value={level.id}>{level.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className={LABEL}>
                    Awarding body
                    <select
                      value={builder.awardingBody}
                      onChange={(event) => updateBuilder({ awardingBody: event.target.value as MockAwardingBody | "" })}
                      className={INPUT}
                    >
                      <option value="">Not specified</option>
                      {BOARDS.map((board) => (
                        <option key={board.id} value={board.id}>{board.label}</option>
                      ))}
                    </select>
                  </label>
                  <label className={LABEL}>
                    Total duration (minutes)
                    <input
                      type="number"
                      min={10}
                      max={300}
                      value={builder.durationMinutes}
                      onChange={(event) => updateBuilder({ durationMinutes: event.target.value })}
                      className={cn(INPUT, "font-figure")}
                    />
                  </label>
                  <label className={LABEL}>
                    Pass mark (%)
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={builder.passMark}
                      onChange={(event) => updateBuilder({ passMark: event.target.value })}
                      className={cn(INPUT, "font-figure")}
                    />
                  </label>
                  <label className={cn(LABEL, "md:col-span-2")}>
                    Description
                    <textarea
                      value={builder.description}
                      maxLength={1000}
                      rows={3}
                      onChange={(event) => updateBuilder({ description: event.target.value })}
                      placeholder="What the exam covers, e.g. the topics in each section."
                      className={INPUT}
                    />
                  </label>
                </div>
              </section>
            {builder.sections.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-shell-border bg-shell-surface px-6 py-14 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-shell-subtle text-shell-secondary">
                  <Plus size={20} strokeWidth={1.75} />
                </span>
                <h2 className="mt-4 text-sm font-semibold text-shell-ink">No sections yet</h2>
                <p className="mt-1 max-w-sm text-ui text-shell-muted">
                  Choose a skill to add the first section of the paper.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {SKILLS.map((skill) => {
                    const Icon = SKILL_META[skill].icon;
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => addSection(skill)}
                        className="inline-flex h-9 items-center gap-2 rounded-lg border border-shell-border bg-shell-surface px-3 text-ui font-medium text-shell-ink transition-colors hover:border-primary/40 hover:bg-shell-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <Icon size={15} strokeWidth={1.75} /> {SKILL_META[skill].label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="paper" type="SECTION">
                  {(paperProvided) => (
                <div ref={paperProvided.innerRef} {...paperProvided.droppableProps}>
                {builder.sections.map((section, sectionIndex) => {
                  const Icon = SKILL_META[section.skill].icon;
                  const allOpen = section.questions.length > 0 && section.questions.every((q) => expanded.has(q.key));
                  // Numbered up front: the drag library may call its render functions more than once.
                  let counter = 0;
                  const numbers = section.questions.map((q) => (isGradable(q) ? ++counter : null));
                  return (
                    <Draggable key={section.key} draggableId={`section-${section.key}`} index={sectionIndex}>
                      {(sectionDrag) => (
                    <div ref={sectionDrag.innerRef} {...sectionDrag.draggableProps} className="pb-5">
                    <article
                      id={`mock-section-${section.key}`}
                      onFocusCapture={() => setFocusSection(section.key)}
                      onPointerDown={() => setFocusSection(section.key)}
                      className={cn(
                        "scroll-mt-24 overflow-hidden rounded-xl border bg-shell-surface",
                        paletteTarget?.key === section.key ? "border-primary/40 ring-1 ring-primary/20" : "border-shell-border",
                        highlightedSection === section.key && "ring-2 ring-primary/40",
                      )}
                    >
                      <header className="flex flex-wrap items-center gap-2 border-b border-shell-border px-4 py-3">
                        <span
                          {...sectionDrag.dragHandleProps}
                          aria-label="Drag to move this section"
                          title="Drag to move this section"
                          className="-ml-1 flex h-8 w-6 shrink-0 cursor-grab items-center justify-center rounded-md text-shell-muted hover:bg-shell-subtle hover:text-shell-ink active:cursor-grabbing"
                        >
                          <GripVertical size={16} strokeWidth={1.75} />
                        </span>
                        <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold", SKILL_META[section.skill].colour)}>
                          <Icon size={13} strokeWidth={2} />
                          {`${SKILL_META[section.skill].label} — Task ${sectionNumber(section)}`}
                        </span>
                        <input
                          value={section.title}
                          maxLength={160}
                          aria-label="Section title"
                          placeholder="Section title"
                          onChange={(event) => updateSection(section.key, { title: event.target.value })}
                          className="min-w-[10rem] flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-shell-ink outline-none hover:border-shell-border focus:border-primary"
                        />
                        <button
                          type="button"
                          onClick={() => setPreviewSection(section)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-shell-border px-2.5 text-xs font-medium text-shell-ink hover:bg-shell-subtle"
                        >
                          <Eye size={14} strokeWidth={1.75} /> Preview
                        </button>
                        <button type="button" onClick={() => removeSection(section)} className={cn(ICON_BUTTON, "hover:bg-rose-500/10 hover:text-rose-600")} aria-label="Delete section">
                          <Trash2 size={15} strokeWidth={1.75} />
                        </button>
                      </header>

                      <div className="space-y-5 p-5">
                        <div className="grid gap-4 sm:grid-cols-[1fr_7rem_7rem]">
                          <label className={LABEL}>
                            Instructions for the learner
                            <input
                              value={section.instructions}
                              onChange={(event) => updateSection(section.key, { instructions: event.target.value })}
                              placeholder="Shown at the top of this section"
                              className={INPUT}
                            />
                          </label>
                          <label className={LABEL}>
                            Time (min)
                            <input
                              type="number"
                              min={1}
                              max={240}
                              value={section.timeLimit}
                              onChange={(event) => updateSection(section.key, { timeLimit: event.target.value })}
                              placeholder="Optional"
                              className={cn(INPUT, "font-figure")}
                            />
                            <span className="mt-1 block text-[11px] font-normal text-shell-muted">
                              {section.skill === "READING"
                                ? "Reading: 45–60 min."
                                : section.skill === "WRITING"
                                  ? "Writing: E1 30, E2 50, E3 70, L1/L2 110 min."
                                  : "Optional. The learner gets this long for the section."}
                            </span>
                          </label>
                          <label className={LABEL}>
                            Marks
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={section.marks}
                              onChange={(event) => updateSection(section.key, { marks: event.target.value })}
                              placeholder={`Auto (${sectionMarks({ ...section, marks: "" })})`}
                              className={cn(INPUT, "font-figure")}
                            />
                          </label>
                        </div>

                        {section.skill === "LISTENING" && (
                          <div className="rounded-xl border border-shell-border bg-shell-subtle/60 p-4">
                            <p className="text-ui font-semibold text-shell-ink">Recording</p>
                            <p className="mt-0.5 text-xs text-shell-muted">Learners hear the audio; the script itself stays hidden.</p>
                            <div className={cn(LABEL, "mt-3")}>
                              <div className="flex items-center justify-between gap-2">
                                <span>Script</span>
                                <button
                                  type="button"
                                  onClick={() => updateSection(section.key, { audioScript: randomScript() })}
                                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                >
                                  <Shuffle className="size-3.5" aria-hidden />
                                  Sample script
                                </button>
                              </div>
                              <textarea
                                aria-label="Script"
                                value={section.audioScript}
                                rows={4}
                                onChange={(event) => updateSection(section.key, { audioScript: event.target.value })}
                                placeholder={section.audioUrl ? "Type a new script to replace the saved recording…" : "What the speaker says. For a conversation, start each turn with a name, e.g.\nMan: Excuse me, where is the library?\nWoman: Go straight on."}
                                className={INPUT}
                              />
                            </div>
                            {/* One voice picker per speaker; any voice can go with any speaker. */}
                            <div className="mt-3 flex flex-wrap items-end gap-2">
                              <label className="flex min-w-[6rem] flex-[1.6] flex-col gap-1 text-xs font-medium text-shell-secondary">
                                Voice engine
                                <select
                                  value={sectionEngine(section)}
                                  onChange={(event) =>
                                    updateSection(section.key, {
                                      speakerVoices: sectionVoices(section, event.target.value as VoiceEngine),
                                    })
                                  }
                                  className={cn(SMALL_SELECT, "w-full")}
                                  aria-label="Voice engine"
                                >
                                  <option value="gemini">Gemini · most natural</option>
                                  <option value="kokoro">Kokoro · free</option>
                                </select>
                              </label>
                              <label className="flex min-w-[6rem] flex-1 flex-col gap-1 text-xs font-medium text-shell-secondary">
                                Accent
                                <select
                                  value={sectionAccent(section)}
                                  onChange={(event) =>
                                    updateSection(section.key, {
                                      speakerVoices: sectionVoices(section, sectionEngine(section), event.target.value as VoiceAccent),
                                    })
                                  }
                                  className={cn(SMALL_SELECT, "w-full")}
                                  aria-label="Accent"
                                >
                                  <option value="british">British</option>
                                  <option value="american">American</option>
                                </select>
                              </label>
                              {Object.entries(sectionVoices(section)).map(([speaker, chosen]) => (
                                <label key={speaker || "narrator"} className="flex min-w-[6rem] flex-[1.3] flex-col gap-1 text-xs font-medium text-shell-secondary">
                                  {speaker || "Voice"}
                                  <select
                                    value={chosen}
                                    onChange={(event) =>
                                      updateSection(section.key, {
                                        speakerVoices: { ...sectionVoices(section), [speaker]: event.target.value },
                                      })
                                    }
                                    className={cn(SMALL_SELECT, "w-full")}
                                    aria-label={speaker ? `Voice for ${speaker}` : "Voice"}
                                  >
                                    {(["f", "m"] as const).map((sex) => (
                                      <optgroup key={sex} label={sex === "f" ? "Women" : "Men"}>
                                        {voicesOf(sectionEngine(section), sectionAccent(section))
                                          .filter((option) => option.id[1] === sex)
                                          .map((option) => (
                                            <option key={option.id} value={option.id}>{voiceLabel(option)}</option>
                                          ))}
                                      </optgroup>
                                    ))}
                                  </select>
                                </label>
                              ))}
                              <label className="flex min-w-[6rem] flex-1 flex-col gap-1 text-xs font-medium text-shell-secondary">
                                Speed
                                <select value={section.speechSpeed ?? "1"} onChange={(event) => updateSection(section.key, { speechSpeed: event.target.value })} className={cn(SMALL_SELECT, "w-full")} aria-label="Speaking speed">
                                  <option value="0.8">Slow</option>
                                  <option value="0.9">A little slow</option>
                                  <option value="1">Normal</option>
                                  <option value="1.1">A little fast</option>
                                  <option value="1.2">Fast</option>
                                </select>
                              </label>
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => void generateListeningAudio(section)}
                                disabled={speechFor === section.key}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-white hover:bg-primary-hover disabled:opacity-50"
                              >
                                {speechFor === section.key ? <Loader2 size={14} className="animate-spin" /> : <Volume2 size={14} />}
                                {section.audioUrl ? "Regenerate audio" : "Generate audio"}
                              </button>
                            </div>
                            {section.audioUrl ? (
                              <AudioPlayer src={section.audioUrl} className="mt-3 w-full" />
                            ) : (
                              section.audioScript.trim() ? (
                              <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">No recording yet. Generate it, or it is made when you save.</p>
                            ) : (
                              <p className="mt-3 text-xs text-shell-muted">Optional. Leave the script empty and each question&apos;s short recording is made into its own audio when you save.</p>
                            )
                            )}
                            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-shell-border pt-3">
                              <label className={LABEL}>
                                Times it can be played
                                <input
                                  type="number"
                                  min={1}
                                  max={5}
                                  value={section.plays}
                                  placeholder={String(defaultPlays(builder.entryType))}
                                  onChange={(event) => updateSection(section.key, { plays: event.target.value })}
                                  className={cn(INPUT, "font-figure")}
                                />
                              </label>
                              <label className={LABEL}>
                                Reading time first (seconds)
                                <input
                                  type="number"
                                  min={0}
                                  max={180}
                                  value={section.readSeconds}
                                  placeholder={String(DEFAULT_READ_SECONDS)}
                                  onChange={(event) => updateSection(section.key, { readSeconds: event.target.value })}
                                  className={cn(INPUT, "font-figure")}
                                />
                              </label>
                              <p className="col-span-2 text-xs text-shell-muted">
                                The recording plays once on its own when learners open this task (after the reading time, if you set one). After that they can press Play again until they reach this number.
                              </p>
                            </div>
                          </div>
                        )}

                        {section.skill === "READING" && (
                          <div className="rounded-xl border border-shell-border bg-shell-subtle/60 p-4">
                            <p className="text-ui font-semibold text-shell-ink">Reading text</p>
                            <p className="mt-0.5 text-xs text-shell-muted">Stays on screen while the learner answers.</p>
                            <div className="mt-3">
                              <p className={LABEL}>Text</p>
                              <RichTextEditor
                                className="mt-1.5"
                                value={section.context}
                                // An emptied editor leaves "<p><br></p>"; store that as no text.
                                onChange={(value) => updateSection(section.key, { context: value.replace(/<(.|\n)*?>/g, "").trim() ? value : "" })}
                                placeholder="Type or paste the notice, email or article learners read…"
                              />
                            </div>
                            <div className="mt-3">
                              <p className={LABEL}>Picture (optional)</p>
                              <ReadingPicture
                                url={section.contextImage}
                                onChange={(url) => updateSection(section.key, { contextImage: url })}
                                keep={keepDraftFile}
                              />
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="text-ui font-semibold text-shell-ink">
                              Questions <span className="font-figure font-normal text-shell-muted">{section.questions.filter(isGradable).length}</span>
                            </h3>
                            {section.questions.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpanded((current) => {
                                    const next = new Set(current);
                                    section.questions.forEach((q) => (allOpen ? next.delete(q.key) : next.add(q.key)));
                                    return next;
                                  })
                                }
                                className="inline-flex items-center gap-1 text-xs font-medium text-shell-secondary hover:text-shell-ink"
                              >
                                {allOpen ? <ChevronsDownUp size={14} /> : <ChevronsUpDown size={14} />}
                                {allOpen ? "Collapse all" : "Expand all"}
                              </button>
                            )}
                          </div>

                          <Droppable droppableId={section.key} type="QUESTION">
                            {(dropProvided) => (
                              <div ref={dropProvided.innerRef} {...dropProvided.droppableProps} className="mt-3 space-y-2">
                                {section.questions.map((question, index) => {
                                  const questionNumber = numbers[index];
                                  return (
                                    <Draggable key={question.key} draggableId={question.key} index={index}>
                                      {(dragProvided) => (
                                        <div id={`mock-question-${question.key}`} ref={dragProvided.innerRef} {...dragProvided.draggableProps}>
                                          <QuestionCard
                                            question={question}
                                            number={questionNumber}
                                            skill={section.skill}
                                            expanded={expanded.has(question.key)}
                                            generating={speechFor === question.key}
                                            dragHandleProps={dragProvided.dragHandleProps}
                                            onToggle={() => toggleExpanded(question.key)}
                                            onChange={(patch) => updateInlineQuestion(section.key, question.key, patch)}
                                            onRemove={() => removeInlineQuestion(section.key, question.key)}
                                            onGenerateAudio={() => void generateQuestionAudio(section, question)}
                                            level={builder.entryType}
                                          />
                                        </div>
                                      )}
                                    </Draggable>
                                  );
                                })}
                                {dropProvided.placeholder}
                              </div>
                            )}
                          </Droppable>

                          {section.questions.length === 0 && (
                            <p className="rounded-xl border border-dashed border-shell-border px-4 py-6 text-center text-ui text-shell-muted">
                              No questions yet. Pick a question type to add the first one.
                            </p>
                          )}

                          {/* On small screens the side palette sits far below, so offer types inline too. */}
                          <div className="mt-3 flex flex-wrap gap-1.5 lg:hidden">
                            {optionsFor(section.skill).map((option) => (
                              <button
                                key={option.type}
                                type="button"
                                onClick={() => addInlineQuestion(section.key, option.type)}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-shell-border px-2.5 text-xs font-medium text-shell-secondary hover:border-primary/40 hover:text-primary"
                              >
                                <Plus size={13} /> {option.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </article>
                    </div>
                      )}
                    </Draggable>
                  );
                })}
                {paperProvided.placeholder}
                </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}

            {builder.sections.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAddMenuOpen((open) => !open)}
                  aria-expanded={addMenuOpen}
                  aria-haspopup="menu"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") setAddMenuOpen(false);
                  }}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-shell-border text-ui font-medium text-shell-secondary transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Plus size={15} /> Add section
                </button>
                {addMenuOpen && (
                  <button
                    type="button"
                    aria-hidden="true"
                    tabIndex={-1}
                    onClick={() => setAddMenuOpen(false)}
                    className="fixed inset-0 z-10 cursor-default bg-transparent"
                  />
                )}
                {addMenuOpen && (
                  <div
                    role="menu"
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setAddMenuOpen(false);
                    }}
                    className="absolute bottom-12 left-1/2 z-20 w-60 -translate-x-1/2 overflow-hidden rounded-xl border border-shell-border bg-shell-surface p-1 shadow-lg"
                  >
                    {SKILLS.map((skill) => {
                      const Icon = SKILL_META[skill].icon;
                      return (
                        <button
                          key={skill}
                          type="button"
                          role="menuitem"
                          onClick={() => addSection(skill)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-ui text-shell-ink transition-colors hover:bg-shell-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                        >
                          <Icon size={15} strokeWidth={1.75} className="text-shell-muted" /> Add {SKILL_META[skill].label} section
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* top matches the gap under the sticky header, so the panel lines up with the paper when it sticks. */}
          <aside className="space-y-4 lg:sticky lg:top-[4.3rem] lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto">
            <section className="overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
              <header className="flex items-center justify-between border-b border-shell-border px-4 py-3">
                <h2 className="text-sm font-semibold text-shell-ink">Summary</h2>
                <span className="text-xs text-shell-muted">{LEVELS.find((level) => level.id === builder.entryType)?.label}</span>
              </header>
              <ul className="divide-y divide-shell-border">
                {SKILLS.map((skill) => {
                  const Icon = SKILL_META[skill].icon;
                  const list = sectionsFor(skill);
                  const questions = list.reduce((total, section) => total + section.questions.filter(isGradable).length, 0);
                  const state = skillState(skill);
                  return (
                    <li key={skill}>
                      <button
                        type="button"
                        onClick={() => scrollToSkill(skill)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-shell-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", SKILL_META[skill].colour)}>
                          <Icon size={14} strokeWidth={2} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-ui font-medium text-shell-ink">{SKILL_META[skill].label}</span>
                          <span className="block text-xs text-shell-muted">
                            {list.length ? `${plural(questions, "question")} · ${plural(list.reduce((total, section) => total + sectionMarks(section), 0), "mark")}` : "Not added · click to add"}
                          </span>
                        </span>
                        {state === "done" ? (
                          <CircleCheck size={16} className="text-emerald-600 dark:text-emerald-400" aria-label="Ready" />
                        ) : (
                          <CircleAlert size={16} className={state === "missing" ? "text-shell-muted" : "text-amber-500"} aria-label="Not ready" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <dl className="grid grid-cols-2 border-t border-shell-border">
                <div className="border-r border-shell-border px-4 py-3">
                  <dt className="text-xs text-shell-muted">Section time</dt>
                  <dd className={cn("font-figure mt-0.5 text-sm font-semibold", totalTime > duration ? "text-amber-600 dark:text-amber-400" : "text-shell-ink")}>
                    {totalTime}/{duration} min
                  </dd>
                </div>
                <div className="px-4 py-3">
                  <dt className="text-xs text-shell-muted">Total marks</dt>
                  <dd className="font-figure mt-0.5 text-sm font-semibold text-shell-ink">{totalMarks}</dd>
                </div>
              </dl>
              <p
                className={cn(
                  "border-t border-shell-border px-4 py-3 text-xs",
                  notReady.length ? "text-shell-secondary" : "text-emerald-700 dark:text-emerald-400",
                )}
              >
                {notReady.length
                  ? `Before publishing: add questions to ${notReady.map((skill) => SKILL_META[skill].label).join(", ")}.`
                  : "All four skills have questions. Ready to publish."}
                {totalTime > duration && ` Section times add up to more than the ${duration} minute total.`}
              </p>
            </section>

            {/* One set of question types, like the activity builder; it adds to the section being worked on. */}
            <section className="overflow-hidden rounded-xl border border-shell-border bg-shell-surface">
              <header className="border-b border-shell-border px-4 py-3">
                <h2 className="text-sm font-semibold text-shell-ink">Question types</h2>
                <p className="truncate text-xs text-shell-muted">
                  {paletteTarget
                    ? `Adds to ${SKILL_META[paletteTarget.skill].label} — Task ${sectionNumber(paletteTarget)}`
                    : "Add a section first, then pick a type."}
                </p>
              </header>
              <div className="grid grid-cols-2 gap-1.5 p-2">
                {optionsFor(paletteTarget?.skill).map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.type}
                      type="button"
                      title={option.hint}
                      disabled={!paletteTarget}
                      onClick={() => paletteTarget && addInlineQuestion(paletteTarget.key, option.type)}
                      className="group flex h-9 min-w-0 items-center gap-2 rounded-lg border border-shell-border px-2.5 text-left transition-colors hover:border-primary/40 hover:bg-shell-accent disabled:pointer-events-none disabled:opacity-40"
                    >
                      <Icon size={14} strokeWidth={1.75} className="shrink-0 text-shell-muted group-hover:text-primary" />
                      <span className="truncate text-xs font-medium text-shell-ink">{option.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </aside>
        </div>

        <Dialog open={saveStep !== null}>
          <DialogContent
            showCloseButton={false}
            className="max-w-sm"
          >
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Loader2 size={18} className="animate-spin text-primary" />
                {publishing ? "Publishing" : "Saving"}
              </DialogTitle>
              <DialogDescription>{saveStep}</DialogDescription>
            </DialogHeader>
            <p className="text-xs text-shell-muted">Please keep this tab open until it finishes.</p>
          </DialogContent>
        </Dialog>

        <Dialog open={Boolean(previewSection)} onOpenChange={(open) => !open && setPreviewSection(null)}>
          <DialogContent className="max-h-[90vh] max-w-5xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Preview: {previewSection?.title}</DialogTitle>
            </DialogHeader>
            {previewSection && (
              <LocalTaskPreview
                title={previewSection.title}
                taskType={previewSection.skill}
                questions={buildPreviewQuestions(previewSection)}
                taskSections={buildPreviewSections(previewSection)}
              />
            )}
          </DialogContent>
        </Dialog>

        {previewTest && testPreview(builder, () => setPreviewTest(false))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {listPreview && testPreview(listPreview, () => setListPreview(null))}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-page font-semibold tracking-[-0.01em] text-shell-ink">Mock tests</h1>
          <p className="mt-0.5 max-w-2xl text-ui text-shell-secondary">
            Build exam-style mocks with their questions, recordings and timings, then preview them as a learner before publishing.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-3.5 text-ui font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <FilePlus2 size={16} strokeWidth={1.75} /> Create mock test
        </button>
      </div>

      <section aria-label="Mock test numbers" className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Published mocks", value: mocks.filter((mock) => mock.status === "PUBLISHED").length, icon: Timer },
          { label: "Drafts in progress", value: mocks.filter((mock) => mock.status === "DRAFT").length, icon: Pencil },
          { label: "Sections across your mocks", value: mocks.reduce((total, mock) => total + mock.sections.length, 0), icon: BookOpen },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-shell-border bg-shell-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-overline font-semibold uppercase tracking-[0.08em] text-shell-muted">{label}</p>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-shell-accent text-primary">
                <Icon strokeWidth={1.75} className="h-[18px] w-[18px]" />
              </span>
            </div>
            {loading ? (
              <Skeleton className="-mt-1 h-7 w-12 bg-shell-ink/10 motion-reduce:animate-none" />
            ) : (
              <p className="font-figure -mt-1 text-[28px] font-semibold leading-none text-shell-ink">{value}</p>
            )}
          </div>
        ))}
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-shell-ink">Your mock tests</h2>
          {loading ? (
            <Skeleton className="h-3.5 w-12 bg-shell-ink/10 motion-reduce:animate-none" />
          ) : (
            <span className="font-figure text-xs text-shell-muted">{mocks.length} total</span>
          )}
        </div>

        {loading ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2" role="status" aria-label="Loading mock tests">
            {[0, 1, 2, 3].map((index) => (
              <MockCardSkeleton key={index} />
            ))}
          </div>
        ) : loadError ? (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5 text-ui text-amber-800 dark:text-amber-300">
            Mock tests are not available from this backend yet. Check the backend logs, then refresh.
          </div>
        ) : mocks.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-shell-border bg-shell-surface p-10 text-center">
            <Timer className="mx-auto text-shell-muted" strokeWidth={1.75} />
            <h3 className="mt-3 text-ui font-semibold text-shell-ink">No mock tests yet</h3>
            <p className="mt-1 text-ui text-shell-muted">Create a draft and add its sections.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {mocks.map((mock) => {
              const skills = new Set(mock.sections.map((section) => section.skill));
              const questions = mock.sections.reduce(
                (total, section) =>
                  total + ((section.content?.questions as { type?: string }[] | undefined) ?? []).filter((q) => q.type !== "INSTRUCTION").length,
                0,
              );
              const iconButton =
                "inline-flex h-8 w-8 items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-shell-subtle hover:text-shell-ink";
              const button =
                "inline-flex h-8 items-center gap-1.5 rounded-lg border border-shell-border bg-shell-surface px-3 text-xs font-medium text-shell-ink transition-colors hover:bg-shell-subtle";
              return (
                <article
                  key={mock.id}
                  className="flex flex-col rounded-xl border border-shell-border bg-shell-surface transition-[border-color,box-shadow] hover:border-primary/30 hover:shadow-sm"
                >
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-semibold",
                        mock.status === "PUBLISHED"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                          : mock.status === "DRAFT"
                            ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                            : "bg-shell-subtle text-shell-muted",
                      )}>
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                        {mock.status === "PUBLISHED" ? "Published" : mock.status === "DRAFT" ? "Draft" : "Archived"}
                      </span>
                      <span className="rounded-md border border-shell-border px-2 py-0.5 text-xs font-medium text-shell-secondary">
                        {LEVELS.find((level) => level.id === mock.entryType)?.label}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold text-shell-ink">{mock.title}</h3>
                    <p className="mt-0.5 line-clamp-1 text-ui text-shell-secondary" title={mock.description || undefined}>
                      {mock.description || "No description yet"}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {SKILLS.filter((skill) => skills.has(skill)).map((skill) => {
                        const Icon = SKILL_META[skill].icon;
                        return (
                          <span
                            key={skill}
                            className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium", SKILL_META[skill].colour)}
                          >
                            <Icon size={12} strokeWidth={1.75} /> {SKILL_META[skill].label}
                          </span>
                        );
                      })}
                    </div>
                    <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-shell-secondary">
                      <div className="inline-flex items-center gap-1.5">
                        <dt className="sr-only">Questions</dt>
                        <ListChecks size={14} className="text-shell-muted" aria-hidden="true" />
                        <dd>{plural(questions, "question")}</dd>
                      </div>
                      <div className="inline-flex items-center gap-1.5">
                        <dt className="sr-only">Sections</dt>
                        <Boxes size={14} className="text-shell-muted" aria-hidden="true" />
                        <dd>{plural(mock.sections.length, "section")}</dd>
                      </div>
                      <div className="inline-flex items-center gap-1.5">
                        <dt className="sr-only">Duration</dt>
                        <Timer size={14} className="text-shell-muted" aria-hidden="true" />
                        <dd>{mock.durationMinutes} min</dd>
                      </div>
                    </dl>
                    {mock.createdAt && (
                      <p className="mt-1.5 text-xs text-shell-muted">
                        Created <time dateTime={mock.createdAt}>{formatWhen(mock.createdAt)}</time>
                        {mock.updatedAt && mock.updatedAt !== mock.createdAt && (
                          <> · Updated <time dateTime={mock.updatedAt}>{formatWhen(mock.updatedAt)}</time></>
                        )}
                      </p>
                    )}
                  </div>
                  <footer className="flex items-center justify-between gap-2 border-t border-shell-border px-4 py-2.5">
                    {/* Delete is a quiet icon button, so the main actions stand out. */}
                    <div className="flex items-center gap-0.5">
                      {mock.status !== "PUBLISHED" && (
                        <button
                          type="button"
                          onClick={() => void removeMock(mock)}
                          aria-label={`Delete ${mock.title}`}
                          title="Delete"
                          className={cn(iconButton, "hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400")}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => (mock.status === "PUBLISHED" ? void editPublished(mock) : openEdit(mock))}
                        className={button}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setListPreview(mockToBuilder(mock))}
                        aria-label={`Preview ${mock.title}`}
                        className={button}
                      >
                        <Eye size={14} /> Preview
                      </button>
                      {mock.status === "DRAFT" && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await publishMockTest(mock.id);
                              toast.success("Mock test published.");
                              await load();
                            } catch (error: any) {
                              const message = error?.response?.data?.message;
                              toast.error(Array.isArray(message) ? message.join(" ") : message || "Add all four skills before publishing.");
                            }
                          }}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-medium text-white transition-colors hover:bg-primary-hover"
                        >
                          <Send size={14} /> Publish
                        </button>
                      )}
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
