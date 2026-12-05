"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Clock3,
  Headphones,
  Loader2,
  Mic,
  Pencil,
  Play,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import {
  getPublishedMocks,
  PublishedMock,
  startMockAttempt,
} from "@/api/mock-test/api";

const SKILL_ICON = {
  LISTENING: Headphones,
  READING: BookOpen,
  WRITING: Pencil,
  SPEAKING: Mic,
} as const;

const SKILL_LABEL = {
  LISTENING: "Listening",
  READING: "Reading",
  WRITING: "Writing",
  SPEAKING: "Speaking",
} as const;

const LEVEL_LABEL: Record<string, string> = {
  ENTRY1: "Entry 1",
  ENTRY2: "Entry 2",
  ENTRY3: "Entry 3",
  LEVEL1: "Level 1",
  LEVEL2: "Level 2",
};

export default function MockTestList() {
  const router = useRouter();
  const [mocks, setMocks] = useState<PublishedMock[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setMocks(await getPublishedMocks());
        setError(false);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const start = async (mock: PublishedMock) => {
    setStarting(mock.id);
    try {
      const attempt = await startMockAttempt(mock.id);
      router.push(`/practice/mock-tests/attempt/${attempt.id}`);
    } catch (failure: unknown) {
      const response = failure as { response?: { data?: { message?: string | string[] } } };
      const message = response.response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(" ") : message || "Could not start this mock test.");
      setStarting(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 p-5 sm:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">Practice</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Mock exams</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Take a full four-skill mock exam under timed conditions. Reading and Listening are
          marked automatically; Writing and Speaking are reviewed by your teacher.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading mock exams…</p>
      ) : error ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Mock exams are not available right now. Try again in a moment.
        </div>
      ) : mocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Timer className="mx-auto text-slate-400" />
          <h3 className="mt-4 font-semibold text-slate-800">No mock exams published yet</h3>
          <p className="mt-2 text-sm text-slate-500">
            Your teacher or admin will publish full mock exams here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {mocks.map((mock) => {
            const skills = [...mock.sections]
              .sort((a, b) => a.order - b.order)
              .map((section) => section.skill);
            return (
              <article key={mock.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                      {LEVEL_LABEL[mock.entryType] ?? mock.entryType}
                      {mock.awardingBody ? ` · ${mock.awardingBody}` : ""}
                    </span>
                    <h2 className="mt-3 text-lg font-bold text-slate-900">{mock.title}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-slate-500">
                    <Clock3 size={14} /> {mock.durationMinutes} min
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                  {mock.description || "Four-skill timed mock exam."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {skills.map((skill, index) => {
                    const Icon = SKILL_ICON[skill];
                    return (
                      <span key={`${skill}-${index}`} className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">
                        <Icon size={12} /> {SKILL_LABEL[skill]}
                      </span>
                    );
                  })}
                </div>
                <div className="mt-5 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Pass mark: {mock.passMark ?? 60}%
                  </span>
                  <button
                    type="button"
                    disabled={starting === mock.id}
                    onClick={() => void start(mock)}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {starting === mock.id ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                    Start mock
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
