"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  getMockAttempt,
  MockAttemptPayload,
  saveMockAnswer,
  submitMockAttempt,
  uploadMockSpeaking,
} from "@/api/mock-test/api";
import { ExamSaved, MockExam, SKILL_ICON } from "./MockExam";
import { WritingFeedback } from "./questions/question_type/WritingFeedback";
import { AudioPlayer } from "@/components/ui/audio-player";

// Older sections link a reading activity instead of inline context; fold it into one passage.
const legacyStimuli = (section: any): any[] => {
  const readingContent = section?.task?.readingContent;
  if (!readingContent) return [];
  try {
    const parsed = JSON.parse(readingContent.content);
    if (Array.isArray(parsed?.sections) && parsed.sections.length) return parsed.sections;
  } catch {
    // not JSON: a single passage
  }
  return [{ title: section.title, imageUrl: readingContent.imageUrl, content: readingContent.content }];
};

const toExamSection = (section: any) => {
  const stimuli = legacyStimuli(section);
  return {
    ...section,
    context:
      section.context ??
      (stimuli.length
        ? {
            content: stimuli.map((item) => `${item.title ? `<h4>${item.title}</h4>` : ""}${item.content ?? ""}`).join(""),
            imageUrl: stimuli.find((item) => item.imageUrl)?.imageUrl,
          }
        : null),
    audioUrl: section.audioUrl ?? stimuli.find((item) => item.audioUrl)?.audioUrl,
    plays: section.content?.plays,
    readSeconds: section.content?.readSeconds,
  };
};

const savedFrom = (payload: MockAttemptPayload): ExamSaved => {
  const saved: ExamSaved = { answers: {}, writing: {}, speaking: {} };
  for (const section of payload.mockTest.sections as any[]) {
    for (const question of section.questions ?? []) {
      const response = question.response;
      const data = response?.answerData;
      if (section.skill === "WRITING") {
        if (data?.text) saved.writing[question.id] = data.text;
      } else if (section.skill === "SPEAKING") {
        // Speaking is marked as it is recorded; only the fact that it was answered is kept.
        if (data?.recordedAt || data?.audioUrl) saved.speaking[question.id] = "done";
      } else if (data != null) {
        saved.answers[question.id] = data;
      }
    }
  }
  return saved;
};

export const MockTestRunner = ({ attemptId }: { attemptId: string }) => {
  const router = useRouter();
  const [attempt, setAttempt] = useState<MockAttemptPayload | null>(null);
  const [loadedAt, setLoadedAt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submitGuard = useRef(false);
  // Answers wait here briefly so fast typing sends one request; submit flushes them first.
  const pending = useRef<Record<string, { timer: ReturnType<typeof setTimeout>; send: () => Promise<void> }>>({});

  useEffect(() => {
    getMockAttempt(attemptId)
      .then((payload) => {
        setAttempt(payload);
        setLoadedAt(Date.now());
      })
      .catch((failure: any) => setError(failure?.response?.data?.message || "Could not load this mock attempt."));
    const queued = pending.current;
    return () => Object.values(queued).forEach((item) => clearTimeout(item.timer));
  }, [attemptId]);

  const sections = useMemo(() => ((attempt?.mockTest.sections ?? []) as any[]).map(toExamSection), [attempt]);
  const initial = useMemo(() => (attempt ? savedFrom(attempt) : undefined), [attempt]);

  const queueSave = (sectionId: string, questionId: string, answerData: any, delay: number) => {
    clearTimeout(pending.current[questionId]?.timer);
    const send = async () => {
      delete pending.current[questionId];
      try {
        await saveMockAnswer(attemptId, { sectionId, questionId, answerData });
      } catch {
        toast.error("Could not save that answer. Check your connection.");
      }
    };
    pending.current[questionId] = { send, timer: setTimeout(send, delay) };
  };

  const submit = async () => {
    if (submitGuard.current) return;
    submitGuard.current = true;
    setSubmitting(true);
    try {
      await Promise.all(
        Object.values(pending.current).map((item) => {
          clearTimeout(item.timer);
          return item.send();
        }),
      );
      setAttempt(await submitMockAttempt(attemptId));
      toast.success("Mock test submitted.");
    } catch (failure: any) {
      submitGuard.current = false;
      const message = failure?.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message || "Could not submit this mock test.");
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="mx-auto max-w-xl p-8">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">{error}</div>
        <button type="button" onClick={() => router.push("/practice/mock-tests")} className="mt-4 text-sm font-semibold text-primary hover:underline">
          Back to mock exams
        </button>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex h-[70vh] items-center justify-center text-sm text-shell-muted">
        <Loader2 className="mr-2 animate-spin" size={18} /> Loading mock test…
      </div>
    );
  }

  if (attempt.status === "COMPLETED") {
    return <ResultView attempt={attempt} onBack={() => router.push("/practice/mock-tests")} />;
  }

  return (
    <MockExam
      attemptId={attemptId}
      title={attempt.mockTest.title}
      durationMinutes={attempt.mockTest.durationMinutes}
      sections={sections}
      initial={initial}
      // shortcut: the server clock starts at "Start mock", so time spent on the intro screen counts; start it on Begin if learners complain.
      deadline={() => loadedAt + attempt.remainingSeconds * 1000}
      submitting={submitting}
      onAnswer={(sectionId, questionId, value) => queueSave(sectionId, questionId, value, 500)}
      onWriting={(sectionId, questionId, text) => queueSave(sectionId, questionId, { text }, 800)}
      onRecording={async (sectionId, questionId, wav) => {
        await uploadMockSpeaking(attemptId, sectionId, wav, questionId);
      }}
      onSubmit={() => void submit()}
      onExit={() => router.push("/practice/mock-tests")}
    />
  );
};

export const ResultView = ({
  attempt,
  onBack,
  preview = false,
}: {
  attempt: MockAttemptPayload;
  onBack: () => void;
  /** Builder preview: nothing was saved and writing/speaking were not marked. */
  preview?: boolean;
}) => {
  const sections = attempt.mockTest.sections as any[];
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-5 sm:p-8">
      <div className="rounded-3xl border border-shell-border bg-shell-surface p-8 text-center shadow-sm">
        <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
          attempt.isPassed ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
        }`}>
          {attempt.isPassed ? <CheckCircle2 size={34} /> : <XCircle size={34} />}
        </div>
        <h1 className="mt-4 text-2xl font-bold text-shell-ink">
          {preview ? "Preview results" : attempt.isPassed ? "Mock exam passed" : "Mock exam completed"}
        </h1>
        <p className="mt-1 text-sm text-shell-muted">{attempt.mockTest.title}</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-shell-subtle p-4">
            <p className="text-2xl font-bold text-shell-ink">{attempt.percentage ?? 0}%</p>
            <p className="text-xs font-semibold text-shell-muted">Overall</p>
          </div>
          <div className="rounded-2xl bg-shell-subtle p-4">
            <p className="text-2xl font-bold text-shell-ink">{attempt.score}</p>
            <p className="text-xs font-semibold text-shell-muted">Marks earned</p>
          </div>
          <div className="rounded-2xl bg-shell-subtle p-4">
            <p className="text-2xl font-bold text-shell-ink">{attempt.mockTest.passMark ?? 60}%</p>
            <p className="text-xs font-semibold text-shell-muted">Pass mark</p>
          </div>
        </div>
        <p className="mx-auto mt-4 max-w-xl text-xs text-shell-muted">
          {preview ? (
            <>
              Nothing from this preview was saved. Reading and Listening are marked with the answer key, like a real attempt.
              Writing and Speaking are marked by AI when learners take the test, so they are left out of this score.
            </>
          ) : (
            <>
              All sections are marked automatically. Reading and Listening use the answer key;
              Writing is marked against the teacher&apos;s criteria. Speaking is marked by listening
              to your recordings, including pronunciation and fluency.
            </>
          )}
        </p>
      </div>

      {attempt.awards && attempt.awards.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {attempt.awards.map((award) => {
            const label =
              award.award === "SPEAKING_LISTENING"
                ? "Speaking and Listening"
                : award.award === "READING"
                  ? "Reading"
                  : "Writing";
            const awardSkills =
              award.award === "SPEAKING_LISTENING"
                ? ["LISTENING", "SPEAKING"]
                : [award.award];
            const awardSections = (attempt.sectionResults ?? []).filter((section) =>
              awardSkills.includes(section.skill),
            );
            return (
              <div
                key={award.award}
                className="rounded-2xl border border-shell-border bg-shell-surface p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-shell-ink">{label}</p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                      award.passed
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                        : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                    }`}
                  >
                    {award.passed ? "Pass" : "Not yet"}
                  </span>
                </div>
                <p className="mt-3 font-figure text-2xl font-bold text-shell-ink">
                  {award.earned} / {award.marks}
                </p>
                <p className="text-xs font-semibold text-shell-muted">
                  {award.percentage}%
                </p>
                {awardSections.length > 0 && (
                  <ul className="mt-3 space-y-1 border-t border-shell-border pt-3 text-xs text-shell-secondary">
                    {awardSections.map((section) => (
                      <li key={section.sectionId} className="flex justify-between gap-2">
                        <span className="truncate">{section.title}</span>
                        <span className="font-figure font-semibold text-shell-ink">
                          {section.earned}/{section.marks}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="space-y-4">
        {sections.map((section: any) => {
          const Icon = SKILL_ICON[section.skill as keyof typeof SKILL_ICON] ?? BookOpen;
          return (
            <div key={section.id} className="rounded-2xl border border-shell-border bg-shell-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-shell-ink">
                  <Icon size={16} /> {section.title}
                </h2>
                <span className="text-xs font-semibold text-shell-muted">
                  {section.questions?.some((question: any) => question.response?.aiScore != null)
                    ? "Auto-marked"
                    : "Auto-marked"}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {(section.questions ?? []).filter((q: any) => q.type !== "INSTRUCTION").map((question: any) => {
                  const isOpen = section.skill === "WRITING" || section.skill === "SPEAKING";
                  const aiScore = question.response?.aiScore;
                  const correct = question.response?.isCorrect;
                  const detail = question.response?.aiCriteria;
                  const writingDetail =
                    section.skill === "WRITING" && detail?.version === 2 ? detail : null;
                  return (
                    <div key={question.id}>
                      <div className="flex items-center justify-between rounded-lg bg-shell-subtle px-3 py-2 text-sm">
                        <span className="truncate text-shell-secondary">
                          {question.config?.question || question.config?.text || question.config?.prompt || `Question ${question.order + 1}`}
                        </span>
                        <span className={`inline-flex items-center gap-1 text-xs font-bold ${
                          isOpen
                            ? "text-blue-600 dark:text-blue-400"
                            : correct
                              ? "text-emerald-600"
                              : "text-red-500"
                        }`}>
                          {isOpen && aiScore != null
                            ? `${aiScore}%`
                            : isOpen
                              ? preview ? "Marked for learners" : "Not marked"
                              : correct
                              ? "Correct"
                              : "Incorrect"}
                        </span>
                      </div>
                      {isOpen && question.response?.aiFeedback && (!writingDetail || !question.response?.answerData?.text) && (
                        <p className="px-3 pb-2 pt-1 text-xs text-shell-muted">
                          {question.response.aiFeedback}
                        </p>
                      )}
                      {writingDetail && question.response?.answerData?.text && (
                        <WritingFeedback
                          text={question.response.answerData.text}
                          detail={writingDetail}
                          feedback={question.response.aiFeedback}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {section.skill === "WRITING" && section.response?.answerData?.text && (
                <div className="mt-3 rounded-xl bg-shell-subtle p-4 text-sm whitespace-pre-wrap text-shell-secondary">
                  {section.response.answerData.text}
                </div>
              )}

              {section.skill === "SPEAKING" && (
                <div className="mt-3 space-y-3">
                  {section.response?.transcript && (
                    <div className="rounded-xl bg-shell-subtle p-4 text-sm text-shell-secondary">
                      <p className="text-xs font-bold uppercase tracking-wide text-shell-muted">Transcript</p>
                      <p className="mt-1 whitespace-pre-wrap">{section.response.transcript}</p>
                    </div>
                  )}
                  {section.response?.answerData?.audioUrl && (
                    <AudioPlayer src={section.response.answerData.audioUrl} className="w-full" />
                  )}
                </div>
              )}

              {(section.skill === "WRITING" || section.skill === "SPEAKING") &&
                section.response?.aiFeedback && (
                  <div className="mt-3 rounded-xl border border-blue-100 bg-blue-50 dark:border-blue-500/30 dark:bg-blue-500/10 p-4 text-sm text-shell-secondary">
                    <p className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                      Automatic marking feedback
                    </p>
                    <p className="mt-1 whitespace-pre-wrap">{section.response.aiFeedback}</p>
                    {Array.isArray(section.response.aiCriteria) && section.response.aiCriteria.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-shell-secondary">
                        {section.response.aiCriteria.map((criterion: any, index: number) => (
                          <li key={index}>
                            <span className="font-semibold">{criterion.name}</span>: {criterion.comment}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        <ArrowLeft size={16} /> {preview ? "Close preview" : "Back to mock exams"}
      </button>
    </div>
  );
};
