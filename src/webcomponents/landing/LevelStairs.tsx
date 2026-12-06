"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Reveal } from "./Reveal";

// Exam figures come from Trinity's ESOL Skills for Life papers (see AGENTS.md, ESOL exam research).
const LEVELS = [
  { short: "E1", name: "Entry 1", detail: "Everyday basics", reading: "24 questions, 45 minutes", writing: "3 tasks, 30 minutes", can: ["Fill in a simple form with your details", "Read short notices and signs", "Say who you are and where you live", "Follow simple instructions"] },
  { short: "E2", name: "Entry 2", detail: "Simple conversations", reading: "24 questions, 60 minutes", writing: "50 minutes", can: ["Write a short email or note", "Understand a phone message", "Talk about things you did last week", "Read a timetable or a leaflet"] },
  { short: "E3", name: "Entry 3", detail: "Work and community", reading: "27 questions, 60 minutes", writing: "70 minutes", can: ["Write a letter to a school or landlord", "Follow announcements and short talks", "Give your opinion in a discussion", "Read longer letters and articles"] },
  { short: "L1", name: "Level 1", detail: "Independent English", reading: "30 questions, 60 minutes", writing: "110 minutes", can: ["Write a formal complaint or report", "Follow a talk and take notes", "Explain and defend a point of view", "Compare information from two texts"] },
  { short: "L2", name: "Level 2", detail: "Study and career", reading: "30 questions, 60 minutes", writing: "110 minutes", can: ["Write a clear, organised essay or review", "Understand detailed arguments", "Lead a discussion and sum it up", "Read complex texts for study or work"] },
];

// From pale to full brand blue: each step up is a little stronger.
const SHADES = ["bg-[#dbe6fd]", "bg-[#b9cefb]", "bg-[#8eaef7]", "bg-[#3b6ce6]", "bg-primary"];

export const LevelStairs = () => {
  const [active, setActive] = useState(1);
  const level = LEVELS[active];

  return (
    <div className="mt-14 grid gap-8 sm:mt-16 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-12">
      <Reveal>
        <div role="group" aria-label="Choose a level" className="grid h-72 grid-cols-5 items-end gap-2 sm:h-80 sm:gap-3">
          {LEVELS.map((item, index) => {
            const on = index === active;
            return (
              <button
                key={item.short}
                type="button"
                aria-pressed={on}
                onClick={() => setActive(index)}
                style={{ height: `${36 + index * 16}%`, "--d": `${index * 90}ms` } as React.CSSProperties}
                className={`lp-grow group relative flex flex-col justify-end rounded-t-xl p-2.5 text-left transition-[box-shadow,filter] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:p-4 ${SHADES[index]} ${
                  on ? "shadow-[0_0_0_3px_var(--ink)]" : "hover:brightness-95"
                }`}
              >
                {on && (
                  <span aria-hidden="true" className="lp-ink absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap font-hand text-2xl text-margin-red">
                    you?
                  </span>
                )}
                <span className={`font-display text-base font-medium sm:text-lg ${index > 2 ? "text-white" : "text-ink"}`}>
                  <span className="sm:hidden">{item.short}</span>
                  <span className="hidden sm:inline">{item.name}</span>
                </span>
                <span className={`mt-0.5 hidden text-sm xl:block ${index > 2 ? "text-white" : "text-ink"}`}>{item.detail}</span>
              </button>
            );
          })}
        </div>
      </Reveal>

      <div key={level.short} aria-live="polite" className="rounded-2xl border border-ink/10 bg-white p-5 animate-in fade-in duration-300 motion-reduce:animate-none sm:p-7">
        <p className="font-display text-xl font-medium tracking-[-0.015em] sm:text-2xl">{level.name}</p>
        <p className="text-small text-ink/75">{level.detail}</p>
        <p className="mt-5 font-medium">At this level you can:</p>
        <ul className="mt-3 space-y-2.5 text-body">
          {level.can.map((item) => (
            <li key={item} className="flex gap-2.5">
              <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-mark-green" strokeWidth={3} />
              {item}
            </li>
          ))}
        </ul>
        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-rule pt-5 text-small">
          <div>
            <dt className="font-medium text-[#047857]">Reading exam</dt>
            <dd className="mt-0.5 text-ink/75">{level.reading}</dd>
          </div>
          <div>
            <dt className="font-medium text-write">Writing exam</dt>
            <dd className="mt-0.5 text-ink/75">{level.writing}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-ink/75">Exam lengths based on Trinity ESOL Skills for Life.</p>
      </div>
    </div>
  );
};
