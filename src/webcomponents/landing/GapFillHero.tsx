"use client";

import Link from "next/link";
import { useState } from "react";
import { Reveal } from "./Reveal";
import { gutter, h1, primaryButton, quietButton, wrap } from "./tokens";

// Colours match each skill's colour inside the app.
const SKILLS = [
  { word: "speak", detail: "Answer exam-style questions out loud and get marks for what you said and how you said it.", text: "text-speak", chip: "border-speak bg-speak text-white", line: "bg-speak/40" },
  { word: "listen", detail: "Hear clear, natural voices in everyday moments: phone messages, appointments, announcements.", text: "text-listen", chip: "border-listen bg-listen text-white", line: "bg-listen/40" },
  { word: "read", detail: "Read notices, letters, timetables and forms like the ones you see every day in the UK.", text: "text-read", chip: "border-read bg-read text-white", line: "bg-read/40" },
  { word: "write", detail: "Write forms, emails and letters, then see your mistakes marked the way a teacher marks them.", text: "text-write", chip: "border-write bg-write text-white", line: "bg-write/40" },
] as const;

type Skill = (typeof SKILLS)[number];

const PenTick = () => (
  <svg viewBox="0 0 48 40" aria-hidden="true" className="absolute -right-[0.55em] -top-[0.35em] h-[0.62em] w-[0.75em] text-mark-green">
    <path
      d="M4 22 C 10 26, 14 31, 17 35 C 24 22, 33 11, 44 4"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      className="[stroke-dasharray:1] [stroke-dashoffset:1] animate-[draw-tick_420ms_ease-out_forwards] motion-reduce:animate-none motion-reduce:[stroke-dashoffset:0]"
    />
  </svg>
);

const WAVE = [40, 70, 95, 55, 85, 35, 75, 100, 60, 45, 80, 50, 30];
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

// Pieces of real screens, pinned to the page, one per skill. The chosen word's piece comes forward.
// Decorative for screen readers (the chips above do the same job); a mouse click on a piece picks its word.
const Collage = ({ chosen, onPick }: { chosen: Skill | null; onPick: (skill: Skill) => void }) => {
  const piece = (word: Skill["word"], base: string, ring: string) => {
    const on = chosen?.word === word;
    const off = chosen && !on;
    return `lp-drop absolute cursor-pointer transition-[rotate,scale,translate,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] hover:-translate-y-1 ${base} ${
      on ? `z-10 !rotate-0 scale-[1.06] ring-2 ${ring} shadow-[0_30px_60px_-28px_rgba(22,35,63,0.6)]` : off ? "opacity-55" : ""
    }`;
  };
  const pick = (word: Skill["word"]) => () => onPick(SKILLS.find((skill) => skill.word === word)!);

  return (
    <Reveal className="relative hidden h-[27rem] lg:block xl:h-[29rem]">
      <div aria-hidden="true" className="absolute inset-0">
        <div onClick={pick("listen")} style={d(150)} className={piece("listen", "left-0 top-6 w-[16rem] rotate-[-3deg] rounded-xl border border-ink/10 bg-white p-5 shadow-[0_18px_36px_-22px_rgba(22,35,63,0.45)] xl:w-[17rem]", "ring-listen")}>
          <span className="rounded-md bg-listen/10 px-2 py-0.5 text-xs font-medium text-[#5b21b6]">Listening</span>
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-listen text-[0.6rem] text-white">▶</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-listen/15"><span className="lp-play block h-full w-1/2 rounded-full bg-listen" /></span>
          </div>
          <p className="mt-3 font-medium text-ink">What time is the appointment?</p>
          <div className="mt-3 space-y-2 text-small">
            <div className="rounded-lg border border-ink/15 px-3 py-1.5 text-ink/80">9:15</div>
            <div className="flex items-center justify-between rounded-lg border-2 border-mark-green bg-mark-green/5 px-3 py-1 font-medium text-ink">
              10:15
              <span className="lp-write font-hand text-2xl leading-none text-mark-green" style={d(900)}>✓</span>
            </div>
          </div>
        </div>

        <div onClick={pick("speak")} style={d(300)} className={piece("speak", "right-0 top-0 w-[12rem] rotate-[4deg] bg-[#fde9c4] p-4 shadow-[0_16px_30px_-20px_rgba(120,70,0,0.5)]", "ring-speak")}>
          <p className="text-sm font-medium text-[#8a4b00]">Speaking</p>
          <div className="lp-wave mt-2 flex h-9 items-center gap-[3px]">
            {WAVE.map((height, index) => (
              <span key={index} style={{ height: `${height}%`, animationDelay: `${index * 90}ms` }} className="w-1.5 rounded-full bg-speak" />
            ))}
          </div>
          <p className="lp-write mt-2 font-hand text-2xl leading-tight text-margin-red" style={d(1200)}>Clear answer! 8/10</p>
        </div>

        <div onClick={pick("write")} style={d(450)} className={piece("write", "bottom-4 left-0 w-[14rem] rotate-[2deg] xl:w-[15rem] rounded-sm border border-ink/10 bg-white px-5 pb-4 pt-5 shadow-[0_18px_36px_-22px_rgba(22,35,63,0.45)]", "ring-write")}>
          <p className="text-xs font-medium text-[#1e40af]">Writing: an email</p>
          <p className="mt-3 text-small leading-7 text-ink">
            I went to the{" "}
            <span className="relative whitespace-nowrap underline decoration-margin-red decoration-wavy decoration-1 underline-offset-4">
              resturant
              <span className="lp-write absolute -top-4 left-1/2 -translate-x-1/2 font-hand text-lg leading-none text-margin-red" style={d(1500)}>Sp</span>
            </span>{" "}
            with my family.
          </p>
          <p className="lp-write mt-1 font-hand text-xl leading-none text-margin-red" style={d(1800)}>Nearly! Check the spelling.</p>
        </div>

        <div onClick={pick("read")} style={d(600)} className={piece("read", "bottom-0 right-0 w-[11.5rem] rotate-[-2deg] xl:w-[12.5rem] bg-[#d5f2e3] p-4 shadow-[0_16px_30px_-20px_rgba(0,80,50,0.5)]", "ring-read")}>
          <p className="text-sm font-medium text-[#065f46]">Reading: a notice</p>
          <p className="mt-1 text-xs text-[#065f46]/90">Bus timetable, question 6 of 7</p>
          <p className="lp-write mt-2 font-hand text-[2rem] leading-none text-mark-green" style={d(2100)}>6/7 Well done</p>
        </div>
      </div>
    </Reveal>
  );
};

export const GapFillHero = () => {
  const [chosen, setChosen] = useState<Skill | null>(null);

  return (
    <section className={`relative isolate overflow-hidden border-b border-rule bg-paper ${gutter}`}>
      {/* Exercise-book ruling and margin line */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.75rem-1px),var(--rule)_calc(2.75rem-1px),var(--rule)_2.75rem)]"
      />
      {/* The red margin line sits just left of the content edge */}
      <div aria-hidden="true" className="absolute inset-y-0 -z-10 hidden w-px bg-margin-red/50 md:block md:left-[calc(max(var(--gut),(100%-80rem)/2)-1.25rem)]" />

      <div className={`relative ${wrap} grid grid-cols-1 items-center gap-12 pb-20 pt-14 md:pt-24 lg:grid-cols-[minmax(0,1fr)_25rem] lg:pb-28 xl:grid-cols-[minmax(0,1fr)_30rem]`}>
        <div>
        <p className="lp-ink font-hand text-[1.625rem] leading-none text-margin-red sm:text-[1.875rem]" style={d(100)}>Fill the gap:</p>

        <h1 className={`lp-rise mt-3 max-w-3xl text-ink ${h1}`} style={d(250)}>
          I want to{" "}
          <span className="relative inline-block min-w-[3.6ch] text-center align-baseline">
            <span aria-live="polite">
              {chosen ? (
                <span key={chosen.word} className={`lp-ink inline-block ${chosen.text}`}>{chosen.word}</span>
              ) : (
                <>
                  {/* Invisible placeholder keeps the blank word-sized; screen readers hear "blank". */}
                  <span aria-hidden="true" className="select-none text-transparent">speak</span>
                  <span className="sr-only">blank</span>
                </>
              )}
            </span>
            {/* The blank: a ruled line that stays under the answer */}
            <span aria-hidden="true" className={`absolute inset-x-0 bottom-[0.06em] h-[0.07em] rounded-full ${chosen ? chosen.line : "bg-ink"}`} />
            {chosen && <PenTick key={chosen.word} />}
          </span>{" "}
          English with confidence.
        </h1>

        <div role="group" aria-label="Choose a word for the gap" className="lp-rise mt-8 flex flex-wrap gap-2.5" style={d(400)}>
          {SKILLS.map((skill) => {
            const active = chosen?.word === skill.word;
            return (
              <button
                key={skill.word}
                type="button"
                aria-pressed={active}
                onClick={() => setChosen(skill)}
                className={`min-h-11 rounded-full border px-5 text-base font-medium transition-[background-color,border-color,color,transform] duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active ? skill.chip : "border-ink/20 bg-white text-ink hover:border-ink/45"
                }`}
              >
                {skill.word}
              </button>
            );
          })}
        </div>

        <div className="lp-rise" style={d(520)}>
        <p key={chosen?.word ?? "intro"} className="mt-5 min-h-[6rem] max-w-xl text-base leading-normal text-ink/70 animate-in fade-in duration-300 motion-reduce:animate-none sm:min-h-[3rem]">
          {chosen
            ? chosen.detail
            : "ESOL practice for adults learning English for life and work in the UK. Take full mock exams, see your marks straight away, and do the work your teacher sets."}
        </p>
        </div>

        <div className="lp-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center" style={d(640)}>
          <Link
            href="/signup"
            className={primaryButton}
          >
            Start practising free
          </Link>
          <a
            href="#try"
            className={quietButton}
          >
            Try a question
          </a>
          <span className="basis-full text-sm text-ink/75"><span className="inline-block">No card needed. Classwork is always free.</span></span>
        </div>
        </div>

        <Collage chosen={chosen} onPick={setChosen} />
      </div>
    </section>
  );
};
