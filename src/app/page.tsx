import { Caveat, Epilogue } from "next/font/google";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { BookOpen, Check, CheckCheck, GraduationCap, Headphones, Layers, Mic, Pause, Pencil, School, Users } from "lucide-react";
import { GapFillHero } from "@/webcomponents/landing/GapFillHero";
import { LandingNav } from "@/webcomponents/landing/LandingNav";
import { Logo } from "@/webcomponents/landing/Logo";
import { LevelStairs } from "@/webcomponents/landing/LevelStairs";
import { Reveal } from "@/webcomponents/landing/Reveal";
import { PauseToggle } from "@/webcomponents/landing/PauseToggle";
import { SampleQuestion } from "@/webcomponents/landing/SampleQuestion";
import { after, gutter, h2, h3, handLabel, inverseButton, lead, primaryButton, section, wrap } from "@/webcomponents/landing/tokens";

// Home page fonts. Loaded as variable fonts with no weight list: a weight list makes Turbopack fail on the font URL.
const epilogue = Epilogue({ subsets: ["latin"], variable: "--font-epilogue", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

const checkList = "mt-6 space-y-3 text-body";
const ruled = "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.75rem-1px),var(--rule)_calc(2.75rem-1px),var(--rule)_2.75rem)]";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const facts = [
  { big: "Entry 1 to Level 2.", small: "All five ESOL levels.", icon: GraduationCap, tone: "text-write" },
  { big: "All four skills.", small: "Listening, reading, writing and speaking.", icon: Layers, tone: "text-listen" },
  { big: "Marked for you.", small: "See your results when you finish.", icon: CheckCheck, tone: "text-read" },
  { big: "Free for classwork.", small: "Paid plans only add premium activities.", icon: Users, tone: "text-speak" },
];

// Dividers per position. Phone: one column, a line above each but the first. Tablet: two columns, so the
// right-hand cells get a line on their left and the second row a line on top. Desktop: four columns, a line left of all but the first.
const FACT_CELL = [
  "",
  "border-t sm:border-t-0 sm:border-l sm:pl-6",
  "border-t sm:pl-0 lg:border-t-0 lg:border-l lg:pl-6",
  "border-t sm:border-l sm:pl-6 lg:border-t-0",
];

const topics = [
  "Booking a doctor's appointment", "Phoning your child's school", "Reading a bus timetable", "A job interview",
  "Renting a flat", "Shopping and prices", "Talking to neighbours", "A letter from the council",
  "Opening a bank account", "Directions in town", "Filling in a form", "Leaving a phone message",
];
const TOPIC_TONES = ["bg-listen/10 text-[#5b21b6]", "bg-read/10 text-[#065f46]", "bg-write/10 text-[#1e40af]", "bg-speak/10 text-[#92400e]"];

const mockResult = [
  { skill: "Listening", task: "A phone message from the doctor's", score: 5, out: 6 },
  { skill: "Reading", task: "A notice at the community centre", score: 6, out: 7 },
  { skill: "Writing", task: "An email to a friend", score: 7, out: 10 },
  { skill: "Speaking", task: "Talking about yourself", score: 7, out: 10 },
];

const register = [
  { learner: "Amina", task: "Reading: a notice", dot: "bg-read", result: "6/7" },
  { learner: "Tomasz", task: "Listening: a phone message", dot: "bg-listen", result: "5/6" },
  { learner: "Hevin", task: "Writing: an email", dot: "bg-write", result: "8/10" },
  { learner: "Joao", task: "Reading: a notice", dot: "bg-read", result: null },
];

const teacherTools = [
  "Build activities from ready-made question types",
  "Turn a PDF worksheet into an activity",
  "Set work for a class, with start and due dates",
  "See results for each learner and each skill",
];

const criteria = [
  { text: "Replies to Sara's email", met: true },
  { text: "Says what happened and when", met: true },
  { text: "Asks a question", met: true },
  { text: "Capital letters and full stops", met: false },
  { text: "Verbs in the past tense", met: false },
];

const codes = [["Sp", "spelling"], ["Gr", "grammar"], ["T", "tense"], ["C", "capital letter"], ["P", "punctuation"]];

const faqs = [
  ["Which levels does it cover?", "Entry 1, Entry 2, Entry 3, Level 1 and Level 2. Every activity and mock exam is set at one of these levels."],
  ["How are writing and speaking marked?", "Automatically. Writing is checked against what the task asks for, plus spelling, grammar and punctuation. Speaking is marked from your recording, and the recording is not kept."],
  ["Do learners pay for classwork?", "No. Activities a teacher sets are free for the learners in that teacher's class."],
  ["Can teachers create their own activities?", "Yes. Teachers can build activities, or import a PDF worksheet, and set them for their classes."],
  ["Do I need to install anything?", "No. It works in a web browser on a computer, tablet or phone. Speaking practice needs a microphone."],
  ["Is this an official exam?", "No. ESOL Master is an independent learning platform, not an awarding body. Mock exams are practice."],
  ["How can a college get in touch?", "Email contact@esolmaster.co.uk to discuss your needs."],
];

const total = mockResult.reduce((sum, row) => sum + row.score, 0);
const totalOut = mockResult.reduce((sum, row) => sum + row.out, 0);

// Fixed bar heights so the waveform looks like speech, not noise.
const wave = [30, 55, 80, 45, 95, 70, 40, 85, 60, 35, 75, 90, 50, 30, 65, 85, 45, 25, 55, 70, 40, 20, 35, 15];

const Chip = ({ children, on, tone = "border-primary bg-primary/5 text-primary" }: { children: ReactNode; on?: boolean; tone?: string }) => (
  <span className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${on ? tone : "border-ink/15 bg-white text-ink/75"}`}>{children}</span>
);

const Tick = ({ children }: { children: ReactNode }) => (
  <li className="flex gap-3">
    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-mark-green" strokeWidth={3} />
    <span>{children}</span>
  </li>
);

// A teacher's correction: the word is underlined and the code is written above it.
const Mark = ({ code, label, d, children }: { code: string; label: string; d: number; children: ReactNode }) => (
  <span className="relative whitespace-nowrap">
    <span className="underline decoration-margin-red decoration-wavy decoration-2 underline-offset-[6px]">{children}</span>
    <span aria-hidden="true" className="lp-write absolute -top-[1.15rem] left-1/2 -translate-x-1/2 font-hand text-[1.35rem] leading-none text-margin-red" style={delay(d)}>
      {code}
    </span>
    <span className="sr-only"> (marked: {label})</span>
  </span>
);

const SkillCard = ({ icon: Icon, name, tone, tint, text, children }: { icon: typeof Headphones; name: string; tone: string; tint: string; text: string; children: ReactNode }) => (
  <article className={`lp-lift flex min-w-0 flex-col rounded-2xl border border-ink/10 p-5 sm:p-7 ${tint}`}>
    <div className="flex items-center gap-3">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className={h3}>{name}</h3>
    </div>
    <p className="mt-2 text-body text-ink/70">{text}</p>
    <div className="mt-6 flex-1 rounded-xl border border-ink/10 bg-white p-5 shadow-[0_12px_28px_-24px_rgba(22,35,63,0.5)]">{children}</div>
  </article>
);

// A How-it-works step: the number in the margin colour, then a small picture of what you will see.
const Step = ({ n, title, text, children }: { n: number; title: string; text: string; children: ReactNode }) => (
  <div className="border-t border-rule pt-6 sm:grid sm:grid-cols-2 sm:items-end sm:gap-x-8 lg:flex lg:flex-col lg:items-stretch">
    <div>
      <span aria-hidden="true" className="lp-write inline-block font-hand text-[2.5rem] leading-none text-margin-red" style={delay((n - 1) * 250)}>{n}.</span>
      <div className="mt-3 max-w-sm text-[0.9375rem] leading-[1.6]">
        <h3 className="inline font-medium text-ink">{title}.</h3>{" "}
        <p className="inline text-ink/70">{text}</p>
      </div>
    </div>
    <div aria-hidden="true" className="mt-6 sm:mt-0 lg:mt-auto lg:pt-6">
      <div className="rounded-xl border border-rule bg-paper p-4">{children}</div>
    </div>
  </div>
);

export default function Home() {
  return (
    <main className={`${epilogue.variable} ${caveat.variable} lp-page min-h-screen overflow-x-clip bg-white text-ink`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <LandingNav />

      <div id="main">
        <GapFillHero />

        {/* What it is, in four plain facts */}
        <section aria-label="At a glance" className={`border-b border-rule ${gutter}`}>
          <dl className={`${wrap} grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`}>
            {facts.map((fact, index) => (
              <div
                key={fact.big}
                className={`border-rule py-6 text-[0.9375rem] leading-[1.6] sm:pr-6 ${FACT_CELL[index]}`}
              >
                <fact.icon className={`mb-3 h-[1.125rem] w-[1.125rem] ${fact.tone}`} strokeWidth={1.75} aria-hidden="true" />
                <dt className="inline font-medium text-ink">{fact.big}</dt>{" "}
                <dd className="inline text-ink/70">{fact.small}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* How it works: a real sequence */}
        <section id="how" className={`scroll-mt-20 ${section}`}>
          <div className={wrap}>
            <h2 className={`max-w-xl ${h2}`}>From your first lesson to exam day.</h2>
            <Reveal as="div" className={`${after} grid gap-x-8 gap-y-12 lg:grid-cols-3`}>
              <Step n={1} title="Start at your level" text="Pick a level from Entry 1 to Level 2, or join your teacher's class with a code.">
                <div className="flex flex-wrap gap-1.5">
                  {["E1", "E2", "E3", "L1", "L2"].map((level) => (
                    <span key={level} className={`rounded-lg px-2.5 py-1 text-sm font-medium ${level === "E2" ? "bg-primary text-white" : "bg-white text-ink/75 ring-1 ring-ink/10"}`}>{level}</span>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-ink/10">
                  <span className="text-sm text-ink/75">Class code</span>
                  <span className="lp-write font-hand text-2xl leading-none text-primary" style={delay(300)}>THU 482</span>
                </div>
              </Step>

              <Step n={2} title="Practise the four skills" text="Short activities in listening, reading, writing and speaking, marked when you finish.">
                <p className="text-sm text-ink/75">This week</p>
                <div className="mt-2 grid grid-cols-5 gap-1.5 text-center">
                  {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => (
                    <div key={day} className={`rounded-lg bg-white py-1.5 ring-1 ${index === 3 ? "ring-2 ring-primary" : "ring-ink/10"}`}>
                      <span className="block text-xs font-medium text-ink/75">{day}</span>
                      <span className="lp-write block h-7 font-hand text-2xl leading-7 text-mark-green" style={delay(300 + index * 180)}>{index < 3 ? "✓" : ""}</span>
                    </div>
                  ))}
                </div>
              </Step>

              <Step n={3} title="Sit a full mock exam" text="Timed like the real test. Your results show what to practise next.">
                <div className="space-y-2">
                  {[["Reading", "86%", "bg-read"], ["Listening", "83%", "bg-listen"], ["Writing", "70%", "bg-write"]].map(([skill, width, colour], index) => (
                    <div key={skill} className="flex items-center gap-3 text-sm">
                      <span className="w-[4.5rem] font-medium">{skill}</span>
                      <span className="h-2 flex-1 rounded-full bg-white ring-1 ring-ink/10">
                        <span className={`lp-write block h-full rounded-full ${colour}`} style={{ width, ...delay(300 + index * 200) }} />
                      </span>
                    </div>
                  ))}
                </div>
                <p className="lp-write pt-1 text-right font-hand text-2xl leading-none text-margin-red" style={delay(1000)}>Pass!</p>
              </Step>
            </Reveal>
          </div>
        </section>

        {/* Real situations, scrolling past like a noticeboard */}
        <section aria-labelledby="topics-title" className="border-y border-rule bg-paper py-12 sm:py-14">
          <div className={gutter}>
            <div className={`${wrap} flex items-center justify-between gap-6`}>
              <h2 id="topics-title" className="font-display text-2xl font-normal leading-tight tracking-[-0.02em] sm:text-[1.75rem]">
                Practise the English you need this week.
              </h2>
              <PauseToggle label="the topics" />
            </div>
          </div>
          <ul className="sr-only">
            {topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
          <div aria-hidden="true" className="mt-7 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
            <div className="lp-marquee flex w-max gap-3 motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:px-8">
              {[...topics, ...topics].map((topic, index) => (
                <span key={index} className={`whitespace-nowrap rounded-full px-5 py-2.5 text-body font-medium ${TOPIC_TONES[index % 4]} ${index >= topics.length ? "motion-reduce:hidden" : ""}`}>
                  {topic}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* The four skills, each shown as a piece of its real screen */}
        <section id="skills" aria-labelledby="skills-title" className={`scroll-mt-20 ${section}`}>
          <div className={wrap}>
            <h2 id="skills-title" className={`max-w-xl ${h2}`}>Every part of the exam, practised the way it is tested.</h2>
            <Reveal as="div" className={`${after} grid gap-5 md:grid-cols-2`}>
              <SkillCard icon={Headphones} name="Listening" tone="bg-listen text-white" tint="bg-[#f6f2fe]" text="Phone messages and announcements, read in clear, natural voices.">
                <div className="flex items-center gap-4">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-listen text-white">
                    <Pause className="h-5 w-5" fill="currentColor" />
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-listen/15">
                    <div className="lp-play h-full w-[42%] rounded-full bg-listen" />
                  </div>
                  <span className="text-sm font-medium text-ink/75">1 of 3</span>
                </div>
                <p className="mt-5 font-medium">What time is the appointment?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip>9:15</Chip>
                  <Chip on tone="border-listen bg-listen/10 text-listen">10:15</Chip>
                  <Chip>11:50</Chip>
                </div>
              </SkillCard>

              <SkillCard icon={BookOpen} name="Reading" tone="bg-read text-white" tint="bg-[#effaf5]" text="Notices, letters, timetables and forms like the ones you see every day.">
                <p className="text-sm font-medium text-ink/75">Bus timetable</p>
                <table className="mt-2 w-full text-left text-small">
                  <tbody>
                    {[["Town centre", "08:10", "08:40"], ["Hospital", "08:25", "08:55"], ["Station", "08:35", "09:05"]].map(([stop, a, b]) => (
                      <tr key={stop} className="border-t border-rule">
                        <th scope="row" className="py-1.5 font-medium">{stop}</th>
                        <td className="py-1.5 text-ink/80">{a}</td>
                        <td className="py-1.5 text-ink/80">{b}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 font-medium">The 08:10 bus gets to the station at 08:35.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip on tone="border-read bg-read/10 text-[#047857]">True</Chip>
                  <Chip>False</Chip>
                  <Chip>Not given</Chip>
                </div>
              </SkillCard>

              <SkillCard icon={Pencil} name="Writing" tone="bg-write text-white" tint="bg-[#f0f5fe]" text="Fill in forms and write emails, then get feedback on each point the task asks for.">
                <p className="text-sm font-medium text-ink/75">Library membership form</p>
                <dl className="mt-3 space-y-3.5">
                  {[["First name", "Amina"], ["Town", "Leeds"], ["Why do you want to join?", "I want to read books with my son."]].map(([label, value], index) => (
                    <div key={label} className="flex flex-wrap items-end gap-x-3 gap-y-1">
                      <dt className="shrink-0 text-small font-medium">{label}</dt>
                      <dd className="min-w-[8rem] flex-1 border-b border-dashed border-ink/30 pb-0.5 font-hand text-2xl leading-none text-write">
                        <span className="lp-write inline-block" style={delay(300 + index * 450)}>{value}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </SkillCard>

              <SkillCard icon={Mic} name="Speaking" tone="bg-speak text-white" tint="bg-[#fef7ec]" text="Answer an examiner's questions out loud. Your marks cover what you said and how you said it.">
                <p className="text-sm font-medium text-ink/75">Examiner</p>
                <p className="mt-1 font-medium">Tell me about your family.</p>
                <div className="mt-4 flex items-center gap-3">
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 animate-[pulse_1.2s_ease-in-out_infinite] rounded-full bg-margin-red motion-reduce:animate-none" />
                  <span className="text-sm font-medium text-ink/80">Recording 0:24</span>
                </div>
                <div aria-hidden="true" className="lp-wave mt-3 flex h-12 items-center gap-[3px] overflow-hidden">
                  {wave.map((height, index) => (
                    <span key={index} style={{ height: `${height}%`, animationDelay: `${(index % 7) * 120}ms` }} className="w-1.5 shrink-0 rounded-full bg-speak" />
                  ))}
                </div>
              </SkillCard>
            </Reveal>
          </div>
        </section>

        {/* Writing feedback: the product's most teacher-like moment */}
        <section id="feedback" aria-labelledby="feedback-title" className={`border-t border-rule bg-paper ${section}`}>
          <div className={wrap}>
            <h2 id="feedback-title" className={`max-w-xl ${h2}`}>Mistakes marked the way a teacher marks them.</h2>
            <p className={lead}>
              Writing comes back with the codes ESOL teachers use, so learners can find each mistake and fix it themselves.
              Tap a mark for a hint, or see the correction.
            </p>
            <Reveal as="div" className={`${after} grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-start`}>
              <figure className="relative border border-ink/10 bg-white shadow-[0_24px_48px_-30px_rgba(22,35,63,0.45)] lg:rotate-[-0.5deg]">
                <figcaption className="border-b border-rule px-5 py-3 text-sm font-medium text-ink/75 sm:pl-14">Entry 2 writing: an email to a friend</figcaption>
                <div className={`relative px-5 pb-16 pt-[2.2rem] sm:pl-14 ${ruled}`}>
                  <div aria-hidden="true" className="absolute inset-y-0 left-8 hidden w-px bg-margin-red/50 sm:block" />
                  <div className="text-[1.0625rem] leading-[2.75rem] text-ink sm:text-[1.15rem]">
                    <p>Hi Sara,</p>
                    <p>
                      Thank you for your email. Last <Mark code="C" label="capital letter" d={200}>saturday</Mark> I <Mark code="T" label="tense" d={500}>go</Mark> to
                      the new <Mark code="Sp" label="spelling" d={800}>resturant</Mark> in town with my family. The food <Mark code="Gr" label="grammar" d={1100}>were</Mark> very
                      good and not <Mark code="P" label="punctuation" d={1400}>expensive</Mark>
                    </p>
                    <p>Would you like to come with me next week?</p>
                    <p>Best wishes,<br />Amina</p>
                  </div>
                  <p className="lp-write absolute bottom-5 right-5 font-hand text-[1.7rem] leading-none text-margin-red" style={delay(1800)}>Good email!</p>
                </div>
              </figure>

              <div className="space-y-5">
                <div className="rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
                  <p className="text-base font-medium">What the task asked for</p>
                  <ul className="mt-4 space-y-3">
                    {criteria.map((item) => (
                      <li key={item.text} className="flex items-center justify-between gap-3 text-body">
                        {item.text}
                        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium ${item.met ? "bg-read/10 text-[#047857]" : "bg-speak/15 text-[#92400e]"}`}>
                          {item.met ? "Met" : "Not yet"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rotate-[1deg] bg-[#fdf1c7] p-5 shadow-[0_16px_30px_-22px_rgba(120,90,0,0.6)]">
                  <p className="text-sm font-medium text-[#7a5b00]">Next step</p>
                  <p className="mt-1 font-hand text-[1.6rem] leading-snug text-ink">Check your verbs. Last Saturday I went to the restaurant.</p>
                </div>
                <dl className="flex flex-wrap gap-x-5 gap-y-2 text-small text-ink/80">
                  {codes.map(([code, meaning]) => (
                    <div key={code} className="flex items-baseline gap-1.5">
                      <dt className="font-hand text-xl leading-none text-margin-red">{code}</dt>
                      <dd>{meaning}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Try one */}
        <section id="try" aria-labelledby="try-title" className={`scroll-mt-20 ${section}`}>
          <div className={wrap}>
            <p className={handLabel}>Try it now:</p>
            <h2 id="try-title" className={`mt-2 max-w-xl ${h2}`}>Read the notice and answer three questions.</h2>
            <div className={after}>
              <SampleQuestion />
            </div>
          </div>
        </section>

        {/* Mock exams: a marked script on the dark cover of the exercise book */}
        <section id="mock-tests" className={`relative scroll-mt-20 overflow-hidden bg-ink text-white ${section}`}>
          <div aria-hidden="true" className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-primary/25 blur-3xl" />
          <Reveal as="div" className={`relative ${wrap} grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start lg:gap-16`}>
            <div>
              <h2 className={`max-w-md ${h2}`}>Full mock exams, marked for you.</h2>
              <p className="mt-3 max-w-md text-[0.9375rem] leading-[1.6] text-white/75">
                All four skills in one sitting, with a timer like the real thing. Reading and listening are marked
                the moment you finish. Writing and speaking get feedback on the points you covered.
              </p>
              <ul className={`${checkList} text-white/90`}>
                {["Questions read aloud in clear voices", "Record your speaking answers in the browser", "A result for each skill, and what to practise next"].map((item) => (
                  <li key={item} className="flex gap-3">
                    <Check aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#4ade80]" strokeWidth={3} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/signup" className={`mt-8 ${inverseButton}`}>Try a mock exam</Link>
            </div>

            <figure className="relative rotate-[-1deg] rounded-sm mx-1.5 bg-paper px-5 pb-7 pt-6 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] sm:px-9 sm:pb-8">
              <div aria-hidden="true" className="absolute inset-y-0 left-4 w-px bg-margin-red/50 sm:left-6" />
              <figcaption className="pl-3 sm:pl-4">
                <p className="text-sm text-ink/75">Entry 1 mock exam</p>
                <p className="text-xl font-medium">Everyday life</p>
              </figcaption>
              <table className="mt-5 w-full text-left">
                <caption className="sr-only">Example mock exam result</caption>
                <tbody>
                  {mockResult.map((row, index) => (
                    <tr key={row.skill} className="border-t border-rule">
                      <th scope="row" className="py-3.5 pl-3 pr-3 align-top sm:pl-4">
                        <span className="block text-body font-medium leading-snug">{row.skill}</span>
                        <span className="block text-sm font-normal text-ink/75">{row.task}</span>
                      </th>
                      <td className="py-3.5 text-right align-top font-hand text-[1.7rem] leading-none text-mark-green">
                        <span className="lp-write inline-block" style={delay(400 + index * 350)}>{row.score}/{row.out}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-4 flex items-end justify-between gap-4 border-t-2 border-ink pl-3 pt-4 sm:pl-4">
                <p className="lp-write font-hand text-[1.75rem] leading-tight text-margin-red" style={delay(2000)}>Pass. Well done!</p>
                <p className="relative shrink-0 px-3 py-1 font-hand text-[1.875rem] leading-none text-margin-red sm:text-[2.2rem]">
                  <svg aria-hidden="true" viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute -inset-1 h-[calc(100%+0.5rem)] w-[calc(100%+0.5rem)] rotate-[-4deg]">
                    <ellipse cx="50" cy="25" rx="47" ry="22" fill="none" stroke="currentColor" strokeWidth="2" pathLength={1} vectorEffect="non-scaling-stroke" className="lp-draw opacity-80" style={delay(1800)} />
                  </svg>
                  <span className="lp-write inline-block" style={delay(1700)}>{total}/{totalOut}</span>
                </p>
              </div>
            </figure>
          </Reveal>
        </section>

        {/* Levels: a staircase you can climb */}
        <section id="levels" className={`scroll-mt-20 border-b border-rule bg-paper ${section}`}>
          <div className={wrap}>
            <h2 className={h2}>Practise at your level, then move up.</h2>
            <p className={lead}>Choose a level to see what learners can do there, and how long the real exams take.</p>
            <LevelStairs />
          </div>
        </section>

        {/* Teachers: a class register with work being set */}
        <section id="teachers" className={`scroll-mt-20 ${section}`}>
          <div className={`${wrap} grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start lg:gap-16`}>
            <div>
              <h2 className={h2}>Spend less time marking.</h2>
              <p className={lead}>
                Set work for your class and see every result in one place. Your learners do the work you set
                without paying for a subscription.
              </p>
              <ul className={checkList}>
                {teacherTools.map((item) => <Tick key={item}>{item}</Tick>)}
              </ul>
              <Link href="/signup" className={`mt-8 ${primaryButton}`}>Create a teacher account</Link>
            </div>

            <Reveal as="div" className="relative pb-36">
              <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_24px_48px_-32px_rgba(22,35,63,0.5)]">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-rule bg-paper px-4 py-3.5 sm:px-5">
                  <p className="font-medium">Thursday class register</p>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-ink/75">Class average</span>
                    <span className="h-2 w-16 rounded-full bg-rule sm:w-20">
                      <span className="lp-write block h-full w-[83%] rounded-full bg-mark-green" style={delay(300)} />
                    </span>
                    <span className="font-medium">83%</span>
                  </div>
                </div>
                <table className="w-full text-left text-small">
                  <caption className="sr-only">Example class register with results</caption>
                  <thead className="text-sm text-ink/75">
                    <tr>
                      <th scope="col" className="px-3 py-2.5 font-medium sm:px-5">Learner</th>
                      <th scope="col" className="px-2 py-2.5 font-medium sm:px-5">Activity</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium sm:px-5">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {register.map((row, index) => (
                      <tr key={row.learner} className="border-t border-rule">
                        <td className="px-3 py-3 font-medium sm:px-5">{row.learner}</td>
                        <td className="px-2 py-3 text-ink/80 sm:px-5">
                          <span className="flex items-center gap-2">
                            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${row.dot}`} />
                            {row.task}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right sm:px-5">
                          {row.result ? (
                            <span className="lp-write inline-block font-hand text-2xl leading-none text-mark-green" style={delay(500 + index * 300)}>{row.result}</span>
                          ) : (
                            <span className="text-sm text-ink/75">Not started</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div aria-hidden="true" className="absolute bottom-0 left-4 w-[17rem] max-w-[calc(100%-2rem)] rotate-[-2deg] rounded-xl border border-ink/10 bg-white p-4 shadow-[0_20px_40px_-20px_rgba(22,35,63,0.45)] lg:-left-8">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-read/10 text-read"><BookOpen className="h-4 w-4" /></span>
                  <p className="font-medium">Reading: a notice</p>
                </div>
                <p className="mt-2 text-sm text-ink/75">Thursday class, 14 learners</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-ink/80">Due Thursday</span>
                  <span className="rounded-lg bg-primary px-3 py-1 text-sm font-medium text-white">Set</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="plans" className={`scroll-mt-20 border-t border-rule bg-paper ${section}`}>
          <div className={wrap}>
            <h2 className={h2}>Free to learn in class.</h2>
            <p className={`${lead} max-w-2xl`}>
              Work your teacher sets is always free. Paid plans add premium activities for learners, and more classes and learners for teachers.
            </p>
            <div className={`${after} grid gap-5 md:grid-cols-2`}>
              {[
                { who: "Learners", line: "Start with your class.", icon: GraduationCap, tone: "bg-read text-white", items: ["Join your class with a code", "Do the work your teacher sets", "See your results and progress"], cta: "Join as a learner" },
                { who: "Teachers", line: "Start with one class and a few activities.", icon: School, tone: "bg-write text-white", items: ["Organise your learners", "Build and set activities", "Follow your class's progress"], cta: "Join as a teacher" },
              ].map((plan) => (
                <div key={plan.who} className="lp-lift flex flex-col rounded-2xl border border-ink/10 bg-white p-5 sm:p-7">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${plan.tone}`}>
                      <plan.icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className={h3}>{plan.who}</h3>
                      <p className="text-small text-ink/75">{plan.line}</p>
                    </div>
                  </div>
                  <ul className={`${checkList} flex-1 font-medium`}>
                    {plan.items.map((item) => <Tick key={item}>{item}</Tick>)}
                  </ul>
                  <Link href="/signup" className="mt-6 inline-flex min-h-11 items-center self-start rounded font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className={`scroll-mt-20 ${section}`}>
          <div className={`${wrap} grid gap-10 lg:grid-cols-2 lg:gap-16`}>
            <div>
              <h2 className={h2}>Questions</h2>
              <p className={lead}>
                Something else? Email{" "}
                <a href="mailto:contact@esolmaster.co.uk" className="break-words font-medium text-primary underline-offset-4 hover:underline">contact@esolmaster.co.uk</a>
              </p>
            </div>
            <div className="divide-y divide-rule border-y border-rule">
              {faqs.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    {question}
                    <span aria-hidden="true" className="text-2xl font-normal text-ink/75 transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-2xl pb-5 text-body text-ink/70">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

      </div>

      {/* The footer: the logo and one line, the link columns, the legal line */}
      <footer className={`border-t border-ink/10 pt-14 sm:pt-16 ${gutter}`}>
        <div className={wrap}>
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-12">
            <div className="sm:col-span-4 lg:col-span-4">
              <Logo />
              <p className="mt-4 max-w-[30ch] font-display text-base leading-snug tracking-[-0.02em]">ESOL practice and classroom tools</p>
            </div>
            {[
              { title: "Exams", links: [["#mock-tests", "Mock exams"], ["#levels", "Levels"], ["#try", "Try a question"]] },
              { title: "Skills", links: [["#skills", "Four skills"], ["#feedback", "Writing marks"]] },
              { title: "Teachers", links: [["#teachers", "Classwork"], ["#plans", "Plans"]] },
              { title: "Questions", links: [["#faq", "Answers"], ["/login", "Log in"], ["/signup", "Sign up"]] },
            ].map((group) => (
              <nav key={group.title} aria-label={group.title} className="lg:col-span-2">
                <h3 className="text-sm font-medium text-ink/75">{group.title}</h3>
                <ul className="mt-4 grid gap-3 text-sm">
                  {group.links.map(([href, label]) => (
                    <li key={href}>
                      {href.startsWith("/") ? (
                        <Link href={href} className="lp-line hover:text-primary">{label}</Link>
                      ) : (
                        <a href={href} className="lp-line hover:text-primary">{label}</a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <p className="mt-14 border-t border-ink/10 py-6 text-[0.8125rem] text-ink/75">
            © {new Date().getFullYear()} ESOL Master. An independent learning platform, not an awarding body.
          </p>
        </div>
      </footer>
    </main>
  );
}
