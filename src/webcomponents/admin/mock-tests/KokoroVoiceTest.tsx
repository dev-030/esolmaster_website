"use client";

import { useRef, useState } from "react";
import { Loader2, Volume2 } from "lucide-react";
import { generateSpeech } from "@/api/task/api";
import { AudioPlayer } from "@/components/ui/audio-player";

const VOICES = [
  { id: "gf_achernar", label: "Achernar · British · soft" },
  { id: "gf_sulafat", label: "Sulafat · British · warm" },
  { id: "gf_aoede", label: "Aoede · British · breezy" },
  { id: "gf_kore", label: "Kore · British · firm" },
  { id: "gf_leda", label: "Leda · British · youthful" },
  { id: "gm_algenib", label: "Algenib · British · gravelly" },
  { id: "gm_charon", label: "Charon · British · informative" },
  { id: "gm_iapetus", label: "Iapetus · British · clear" },
  { id: "gm_puck", label: "Puck · British · upbeat" },
  { id: "gm_orus", label: "Orus · British · firm" },
  { id: "uf_achernar", label: "Achernar · American · soft" },
  { id: "uf_sulafat", label: "Sulafat · American · warm" },
  { id: "uf_aoede", label: "Aoede · American · breezy" },
  { id: "uf_kore", label: "Kore · American · firm" },
  { id: "uf_leda", label: "Leda · American · youthful" },
  { id: "um_algenib", label: "Algenib · American · gravelly" },
  { id: "um_charon", label: "Charon · American · informative" },
  { id: "um_iapetus", label: "Iapetus · American · clear" },
  { id: "um_puck", label: "Puck · American · upbeat" },
  { id: "um_orus", label: "Orus · American · firm" },
  { id: "bf_emma", label: "Emma · British · good" },
  { id: "bf_isabella", label: "Isabella · British · okay" },
  { id: "bf_alice", label: "Alice · British · basic" },
  { id: "bf_lily", label: "Lily · British · basic" },
  { id: "bm_george", label: "George · British · okay" },
  { id: "bm_fable", label: "Fable · British · okay" },
  { id: "bm_lewis", label: "Lewis · British · basic" },
  { id: "bm_daniel", label: "Daniel · British · basic" },
  { id: "af_heart", label: "Heart · American · best" },
  { id: "af_bella", label: "Bella · American · best" },
  { id: "af_nicole", label: "Nicole · American · good" },
  { id: "af_sarah", label: "Sarah · American · good" },
  { id: "af_aoede", label: "Aoede · American · good" },
  { id: "af_kore", label: "Kore · American · good" },
  { id: "af_nova", label: "Nova · American · okay" },
  { id: "af_alloy", label: "Alloy · American · okay" },
  { id: "am_michael", label: "Michael · American · good" },
  { id: "am_fenrir", label: "Fenrir · American · good" },
  { id: "am_puck", label: "Puck · American · good" },
  { id: "am_echo", label: "Echo · American · basic" },
  { id: "am_eric", label: "Eric · American · basic" },
  { id: "am_liam", label: "Liam · American · basic" },
  { id: "am_onyx", label: "Onyx · American · basic" },
];

const GROUPS = [["gf", "Gemini · British women"], ["gm", "Gemini · British men"], ["uf", "Gemini · American women"], ["um", "Gemini · American men"], ["bf", "Kokoro (free) · British women"], ["bm", "Kokoro (free) · British men"], ["af", "Kokoro (free) · American women"], ["am", "Kokoro (free) · American men"]] as const;

export default function KokoroVoiceTest() {
  const [text, setText] = useState("Welcome to ESOL Master. Listen carefully, then answer the question.");
  const [voice, setVoice] = useState("gf_achernar");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const requestId = useRef(0);

  const invalidate = () => {
    requestId.current += 1;
    setAudioUrl(null);
    setError(null);
    setGenerating(false);
  };

  const generate = async () => {
    const script = text.trim();
    if (!script || script.length > 5000) {
      setError("Enter between 1 and 5,000 characters of text.");
      return;
    }

    const currentRequest = ++requestId.current;
    setAudioUrl(null);
    setError(null);
    setGenerating(true);
    try {
      const result = await generateSpeech(script, voice);
      if (requestId.current !== currentRequest) return;
      setAudioUrl(result.audioUrl);
    } catch (failure: unknown) {
      if (requestId.current !== currentRequest) return;
      const response = failure as { response?: { data?: { message?: string | string[] } } };
      const message = response.response?.data?.message;
      setError(Array.isArray(message) ? message.join(" ") : message || "Could not generate speech. Check the voice service (Gemini key or Kokoro).");
    } finally {
      if (requestId.current === currentRequest) setGenerating(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl space-y-7 p-5 sm:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600">Audio sample</p>
        <h1 className="mt-2 text-page font-medium tracking-[-0.02em] text-shell-ink">Voice test</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Type a script, choose a British voice, and generate a sample to hear how it sounds. This is a voice test, not a mock-test builder.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <label htmlFor="kokoro-script" className="block text-sm font-semibold text-slate-800">Text to read aloud</label>
        <textarea
          id="kokoro-script"
          value={text}
          onChange={(event) => { invalidate(); setText(event.target.value); }}
          maxLength={5000}
          rows={7}
          className="mt-3 w-full resize-y rounded-xl border border-slate-200 p-4 text-base leading-7 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          placeholder="Type the words you want the voice to read…"
        />
        <p className="mt-1 text-right text-xs text-slate-500">{text.length.toLocaleString()} / 5,000 characters</p>

        <label htmlFor="kokoro-voice" className="mt-5 block text-sm font-semibold text-slate-800">Voice</label>
        <select
          id="kokoro-voice"
          value={voice}
          onChange={(event) => { invalidate(); setVoice(event.target.value); }}
          className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-sm"
        >
          {GROUPS.map(([prefix, title]) => (
            <optgroup key={prefix} label={title}>
              {VOICES.filter((option) => option.id.startsWith(prefix)).map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </optgroup>
          ))}
        </select>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={generating || !text.trim()}
            onClick={() => void generate()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generating ? <Loader2 size={18} className="animate-spin" /> : <Volume2 size={18} />}
            {generating ? "Generating voice…" : "Generate sample"}
          </button>
          {generating && <span role="status" className="text-sm text-slate-500">The first sample may take a little longer.</span>}
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

        {audioUrl && (
          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <p className="mb-3 text-sm font-semibold text-slate-800">Your sample is ready</p>
            <AudioPlayer key={audioUrl} preload="metadata" src={audioUrl} className="w-full" />
          </div>
        )}
      </section>
    </main>
  );
}
