"use client";

import Link from "next/link";
import { useState } from "react";
import { primaryButton, quietButton } from "./tokens";

const QUESTIONS = [
  { q: "Where is the Tuesday class now?", options: ["Room 1", "Room 4", "The library"], answer: 1, why: "The notice says the class moves to Room 4.", hint: "Read the first line of the notice again." },
  { q: "What must learners bring?", options: ["A bag and a pen", "Tea and coffee", "A pen and a dictionary"], answer: 2, why: "Line two says: bring a pen and your own dictionary.", hint: "Look at the second line." },
  { q: "How much is the tea and coffee?", options: ["£1", "It is free", "50p"], answer: 1, why: "The last line says tea and coffee are free.", hint: "Read the last line." },
];

// A short Entry 1 reading task, marked on the spot like a teacher would.
export const SampleQuestion = () => {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [firstTry, setFirstTry] = useState(true);
  const done = step === QUESTIONS.length;
  const item = QUESTIONS[Math.min(step, QUESTIONS.length - 1)];
  const right = picked === item.answer;

  const choose = (index: number) => {
    if (right) return;
    setPicked(index);
    if (index === item.answer && firstTry) setScore((value) => value + 1);
    if (index !== item.answer) setFirstTry(false);
  };

  const next = () => {
    setStep((value) => value + 1);
    setPicked(null);
    setFirstTry(true);
  };

  const restart = () => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setFirstTry(true);
  };

  return (
    <div className="grid gap-10 rounded-3xl bg-[#e9eff9] px-4 py-8 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:p-14">
      {/* The notice, pinned up like the ones on a community-centre board */}
      <figure className="relative mx-auto w-full max-w-md rotate-[1deg] border border-ink/10 bg-[#fffdf5] px-5 pb-8 pt-9 sm:px-7 shadow-[0_22px_40px_-26px_rgba(22,35,63,0.55)]">
        <span aria-hidden="true" className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-2deg] bg-[#f3e3a0]/85" />
        <figcaption className="text-center text-sm font-medium text-ink/75">Riverside Community Centre</figcaption>
        <p className="mt-2 text-center font-display text-2xl font-medium tracking-[-0.02em] text-ink">English classes</p>
        <div className="mt-5 space-y-3 text-body text-ink/80">
          <p>From Monday 12 January, the Tuesday evening class moves to Room 4.</p>
          <p>Please bring a pen and your own dictionary.</p>
          <p>Tea and coffee are free.</p>
        </div>
      </figure>

      {done ? (
        <div className="text-center animate-in fade-in duration-300 motion-reduce:animate-none lg:text-left">
          <p className="text-small font-medium text-ink/75">Reading, Entry 1</p>
          <p className="mt-2 inline-block relative px-5 py-2 font-hand text-6xl leading-none text-margin-red">
            <span aria-hidden="true" className="absolute inset-0 rotate-[-4deg] rounded-[50%] border-[3px] border-margin-red/80" />
            {score}/{QUESTIONS.length}
          </p>
          <p className="mt-4 font-display text-xl font-medium text-ink sm:text-2xl">{score === QUESTIONS.length ? "Full marks. Well done!" : score === 0 ? "Read the notice again, line by line, and try once more." : "Good work. Read the notice again to find what you missed."}</p>
          <p className="mt-2 text-body text-ink/80">A full mock exam has listening, reading, writing and speaking, all marked for you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link href="/signup" className={primaryButton}>
              Try a full mock exam
            </Link>
            <button type="button" onClick={restart} className={quietButton}>
              Start again
            </button>
          </div>
        </div>
      ) : (
        <div key={step} className="animate-in fade-in slide-in-from-right-2 duration-300 motion-reduce:animate-none">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-small font-medium text-ink/75">Reading, Entry 1</p>
            <div aria-hidden="true" className="flex gap-1.5">
              {QUESTIONS.map((_, index) => (
                <span key={index} className={`h-1.5 w-8 rounded-full ${index < step ? "bg-mark-green" : index === step ? "bg-primary" : "bg-ink/15"}`} />
              ))}
            </div>
            <p className="text-sm text-ink/75">Question {step + 1} of {QUESTIONS.length}</p>
          </div>
          <p id="sample-q" className="mt-2 font-display text-xl font-medium text-ink sm:text-2xl">{item.q}</p>
          <div role="radiogroup" aria-labelledby="sample-q" className="mt-5 grid gap-2.5 sm:max-w-sm">
            {item.options.map((option, index) => {
              const chosen = picked === index;
              const tone = chosen ? (right ? "border-mark-green bg-[#ecf8f2]" : "border-margin-red bg-[#fdf0ee]") : "border-ink/15 bg-white hover:border-primary";
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  onClick={() => choose(index)}
                  className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 text-left text-body font-medium text-ink transition-[background-color,border-color,transform] duration-200 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${tone}`}
                >
                  <span>
                    <span className="mr-3 text-ink/75">{String.fromCharCode(65 + index)}</span>
                    {option}
                  </span>
                  {chosen && (
                    <span aria-hidden="true" className={`font-hand text-3xl leading-none ${right ? "text-mark-green" : "text-margin-red"}`}>
                      {right ? "✓" : "✗"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div aria-live="polite" className="mt-4 flex min-h-[3.25rem] max-w-sm flex-wrap items-center gap-x-4 gap-y-3 text-body">
            {picked === null ? (
              <span className="text-ink/75">Choose an answer. It is marked straight away.</span>
            ) : right ? (
              <>
                <span className="text-mark-green">Correct. {item.why}</span>
                <button type="button" onClick={next} className="inline-flex min-h-11 items-center rounded-xl bg-ink px-5 font-medium text-white transition-[background-color,transform] duration-200 hover:bg-primary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  {step === QUESTIONS.length - 1 ? "See your score" : "Next question"}
                </button>
              </>
            ) : (
              <span className="text-margin-red">Not quite. {item.hint}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
