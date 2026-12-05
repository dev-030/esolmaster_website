"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { axios } from "@/lib/axios";
import { toast } from "sonner";
import { ArrowRight, Archive, BookOpen, Clock3, FilePlus2, Loader2, RotateCcw, Save, Timer } from "lucide-react";

type Skill = "LISTENING" | "READING" | "WRITING" | "SPEAKING";
type Level = "ENTRY1" | "ENTRY2" | "ENTRY3" | "LEVEL1" | "LEVEL2";
type Mock = {
  id: string;
  title: string;
  description: string | null;
  entryType: Level;
  durationMinutes: number;
  status: "DRAFT" | "ARCHIVED";
  parts: { skill: Skill; taskId: string; task: { title: string; status: string } }[];
};
type Activity = { id: string; title: string; type: Skill; _count: { questions: number } };

const SKILLS: Skill[] = ["LISTENING", "READING", "WRITING", "SPEAKING"];
const LEVELS: { id: Level; label: string }[] = [
  { id: "ENTRY1", label: "Entry 1" }, { id: "ENTRY2", label: "Entry 2" },
  { id: "ENTRY3", label: "Entry 3" }, { id: "LEVEL1", label: "Level 1" },
  { id: "LEVEL2", label: "Level 2" },
];

export default function MockTestManager() {
  const [mocks, setMocks] = useState<Mock[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<Level>("ENTRY1");
  const [durationMinutes, setDurationMinutes] = useState(65);
  const [parts, setParts] = useState<Partial<Record<Skill, string>>>({});

  const load = async () => {
    try {
      const [mockResponse, activityResponse] = await Promise.all([
        axios.get<Mock[]>("/mock-tests"), axios.get<Activity[]>("/mock-tests/activities"),
      ]);
      setMocks(mockResponse.data);
      setActivities(activityResponse.data);
      setLoadError(false);
    } catch {
      setLoadError(true);
      toast.error("Could not load mock tests. Check the backend and migration.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const openNew = () => {
    setEditingId(null); setTitle(""); setDescription(""); setLevel("ENTRY1"); setDurationMinutes(65); setParts({}); setFormOpen(true);
  };
  const openEdit = (mock: Mock) => {
    setEditingId(mock.id); setTitle(mock.title); setDescription(mock.description || ""); setLevel(mock.entryType);
    setDurationMinutes(mock.durationMinutes); setParts(Object.fromEntries(mock.parts.map((part) => [part.skill, part.taskId])));
    setFormOpen(true);
  };

  const save = async () => {
    if (!title.trim()) return toast.error("Enter a title for this mock test.");
    if (!Number.isInteger(durationMinutes) || durationMinutes < 10 || durationMinutes > 240) return toast.error("Set a time between 10 and 240 minutes.");
    setSaving(true);
    const payload = {
      title: title.trim(), description: description.trim(), entryType: level, durationMinutes,
      parts: SKILLS.filter((skill) => parts[skill]).map((skill) => ({ skill, taskId: parts[skill] })),
    };
    try {
      if (editingId) await axios.patch(`/mock-tests/${editingId}`, payload);
      else await axios.post("/mock-tests", payload);
      toast.success("Mock test draft saved.");
      setFormOpen(false);
      await load();
    } catch {
      toast.error("Could not save this mock test. Check the selected activities.");
    } finally {
      setSaving(false);
    }
  };

  const changeArchive = async (mock: Mock) => {
    try {
      await axios.patch(`/mock-tests/${mock.id}/${mock.status === "ARCHIVED" ? "restore" : "archive"}`);
      toast.success(mock.status === "ARCHIVED" ? "Draft restored." : "Draft archived.");
      await load();
    } catch { toast.error("Could not update this mock test."); }
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7 p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">Assessment studio</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Mock Tests</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Prepare full-test drafts separately from classroom activities. Build each skill from reviewed activities.</p></div>
        <button type="button" onClick={openNew} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"><FilePlus2 size={17} /> Create mock test</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><Timer className="text-blue-600" size={21} /><p className="mt-3 text-2xl font-bold text-slate-900">{mocks.filter((mock) => mock.status === "DRAFT").length}</p><p className="text-sm text-slate-600">Active drafts</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><BookOpen className="text-emerald-600" size={21} /><p className="mt-3 text-2xl font-bold text-slate-900">{activities.length}</p><p className="text-sm text-slate-600">Approved activities available</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><Clock3 className="text-amber-600" size={21} /><p className="mt-3 text-sm font-bold text-slate-900">Runner in development</p><p className="mt-1 text-sm text-slate-600">Drafts cannot be published to learners yet.</p></div></div>

      {formOpen && <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-7"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold text-slate-900">{editingId ? "Edit mock test draft" : "Create mock test draft"}</h2><button type="button" onClick={() => setFormOpen(false)} className="text-sm font-semibold text-slate-500 hover:text-slate-800">Close</button></div><div className="mt-6 grid gap-5 md:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Title<input value={title} maxLength={160} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Entry 1 practice mock" className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500" /></label><label className="text-sm font-semibold text-slate-700">Level<select value={level} onChange={(event) => setLevel(event.target.value as Level)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 font-normal outline-none focus:border-blue-500">{LEVELS.map((entry) => <option value={entry.id} key={entry.id}>{entry.label}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Duration (minutes)<input type="number" min={10} max={240} value={durationMinutes} onChange={(event) => setDurationMinutes(Number(event.target.value))} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500" /></label><label className="text-sm font-semibold text-slate-700">Description<textarea value={description} maxLength={1000} onChange={(event) => setDescription(event.target.value)} rows={2} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-blue-500" /></label></div><div className="mt-6 border-t border-slate-100 pt-6"><h3 className="font-bold text-slate-900">Skill sections</h3><p className="mt-1 text-sm text-slate-500">Choose one approved activity per skill. You can save an incomplete draft.</p><div className="mt-4 grid gap-4 md:grid-cols-2">{SKILLS.map((skill) => <label key={skill} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm font-semibold text-slate-700">{skill[0] + skill.slice(1).toLowerCase()}<select value={parts[skill] || ""} onChange={(event) => setParts((current) => ({ ...current, [skill]: event.target.value }))} className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 font-normal"><option value="">No activity selected</option>{activities.filter((activity) => activity.type === skill && activity._count.questions > 0).map((activity) => <option key={activity.id} value={activity.id}>{activity.title} · {activity._count.questions} questions</option>)}</select></label>)}</div><Link href="/assign-task" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">Need an activity? Open Activity Builder <ArrowRight size={15} /></Link></div><div className="mt-7 flex justify-end"><button type="button" disabled={saving} onClick={save} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">{saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Save draft</button></div></section>}

      <section><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-900">Your mock tests</h2><span className="text-sm text-slate-500">{mocks.length} total</span></div>{loading ? <p className="mt-5 text-sm text-slate-500">Loading mock tests…</p> : loadError ? <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">Mock tests are not available from this backend yet. Apply the database migration and restart the backend, then refresh this page.</div> : mocks.length === 0 ? <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><Timer className="mx-auto text-slate-400" /><h3 className="mt-4 font-semibold text-slate-800">No mock test drafts yet</h3><p className="mt-2 text-sm text-slate-500">Create a draft and start assembling its skill sections.</p></div> : <div className="mt-5 grid gap-4 md:grid-cols-2">{mocks.map((mock) => <article key={mock.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-4"><div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${mock.status === "DRAFT" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500"}`}>{mock.status === "DRAFT" ? "Draft" : "Archived"}</span><h3 className="mt-3 text-lg font-bold text-slate-900">{mock.title}</h3></div><span className="whitespace-nowrap text-xs font-semibold text-slate-500">{LEVELS.find((entry) => entry.id === mock.entryType)?.label}</span></div><p className="mt-2 text-sm text-slate-500">{mock.description || "No description yet"}</p><div className="mt-4 flex flex-wrap gap-2">{SKILLS.map((skill) => <span key={skill} className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${mock.parts.some((part) => part.skill === skill) ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>{skill[0] + skill.slice(1).toLowerCase()}</span>)}</div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm"><span className="text-slate-500">{mock.durationMinutes} min · {mock.parts.length}/4 skills</span><div className="flex gap-3">{mock.status === "DRAFT" && <button type="button" onClick={() => openEdit(mock)} className="font-semibold text-blue-600 hover:underline">Edit</button>}<button type="button" onClick={() => changeArchive(mock)} className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900">{mock.status === "ARCHIVED" ? <RotateCcw size={15} /> : <Archive size={15} />}{mock.status === "ARCHIVED" ? "Restore" : "Archive"}</button></div></div></article>)}</div>}</section>
    </div>
  );
}
