import { Caveat, Epilogue } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/webcomponents/landing/Logo";

// Same type as the home page. Variable fonts with no weight list (a weight list breaks Turbopack's font URL).
const epilogue = Epilogue({ subsets: ["latin"], variable: "--font-epilogue", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

// Shared field and button styles for the sign-in, sign-up and reset screens.
export const authLabel = "block text-[0.8125rem] font-medium text-ink";
export const authInput =
  "h-10 rounded-lg border-ink/15 bg-white text-[0.9375rem] md:text-[0.9375rem] text-ink shadow-none transition-colors placeholder:text-ink/45 hover:border-ink/30 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15";
export const authIcon = "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/45 transition-colors group-focus-within:text-primary";
export const authEye =
  "absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink/55 transition-colors hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-primary";
export const authError = "text-xs text-[#b42318]";
export const authPrimary =
  "lp-arrow flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary text-[0.9375rem] font-medium text-white transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#1d4ed8] active:translate-y-px active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-60 disabled:after:hidden";
export const authSecondary =
  "flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-ink/15 bg-white text-[0.9375rem] font-medium text-ink transition-[background-color,border-color,transform] duration-200 hover:-translate-y-px hover:border-ink/35 hover:bg-ink/[0.02] active:translate-y-px active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
// Same drawn underline as the home page links (.lp-line).
export const authLink = "lp-line font-medium text-primary focus-visible:outline-2 focus-visible:outline-primary rounded-sm";

export const AuthDivider = () => (
  <div className="flex items-center gap-3 py-1 text-[0.8125rem] text-ink/60">
    <span className="h-px flex-1 bg-ink/10" />
    or
    <span className="h-px flex-1 bg-ink/10" />
  </div>
);

export const GoogleIcon = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

// The exercise-book side panel: ruled paper, a red margin, and a pinned piece that fits the screen.
const PANELS = {
  login: {
    note: "Welcome back!",
    title: "Entry 1 mock exam",
    rows: [["Listening", "5/6"], ["Reading", "6/7"], ["Writing", "7/10"], ["Speaking", "8/10"]],
    mark: "Pass. Well done!",
  },
  signup: {
    note: "Your first lesson:",
    title: "What you can do here",
    rows: [["Full mock exams", "✓"], ["All four skills", "✓"], ["Marks straight away", "✓"], ["Work your teacher sets", "✓"]],
    mark: "Free to start!",
  },
  reset: {
    note: "No problem:",
    title: "Reset your password",
    rows: [["Enter your email", "1"], ["Type the 6-digit code", "2"], ["Choose a new password", "3"]],
    mark: "Back in a minute.",
  },
  onboarding: {
    note: "Nearly there:",
    title: "Setting up your account",
    rows: [["Account created", "✓"], ["Your details", "2"], ["Start practising", "3"]],
    mark: "One more step!",
  },
} as const;

const Panel = ({ kind }: { kind: keyof typeof PANELS }) => {
  const panel = PANELS[kind];
  return (
    <aside aria-hidden="true" className="relative isolate hidden overflow-hidden border-l border-rule bg-paper lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:justify-center">
      <div className="absolute inset-0 -z-10 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.75rem-1px),var(--rule)_calc(2.75rem-1px),var(--rule)_2.75rem)]" />
      <div className="absolute inset-y-0 left-16 -z-10 w-px bg-margin-red/50" />
      <div className="lp-reveal is-in relative w-[22rem]">
        <p className="lp-write mb-5 font-hand text-[1.875rem] leading-none text-margin-red" style={d(200)}>{panel.note}</p>
        <div className="lp-drop rotate-[-1.5deg] rounded-sm border border-ink/10 bg-white px-7 pb-7 pt-6 shadow-[0_30px_60px_-30px_rgba(22,35,63,0.5)]" style={d(100)}>
          <p className="font-display text-lg font-medium tracking-[-0.01em]">{panel.title}</p>
          <ul className="mt-4 divide-y divide-rule">
            {panel.rows.map(([label, value], index) => (
              <li key={label} className="flex items-center justify-between py-2.5 text-sm">
                {label}
                <span className="lp-write font-hand text-[1.5rem] leading-none text-mark-green" style={d(500 + index * 220)}>{value}</span>
              </li>
            ))}
          </ul>
          <p className="lp-write mt-4 font-hand text-[1.5rem] leading-none text-margin-red" style={d(1500)}>{panel.mark}</p>
        </div>
        <div className="lp-drop absolute -right-10 -top-6 w-36 rotate-[5deg] bg-[#fde9c4] p-3 text-sm font-medium text-[#8a4b00] shadow-[0_16px_30px_-20px_rgba(120,70,0,0.5)]" style={d(400)}>
          Entry 1 to Level 2
        </div>
      </div>
    </aside>
  );
};

export const AuthShell = ({ kind, title, intro, children, footer }: { kind: keyof typeof PANELS; title: ReactNode; intro: ReactNode; children: ReactNode; footer?: ReactNode }) => (
  <div className={`${epilogue.variable} ${caveat.variable} lp-page min-h-screen bg-white text-ink lg:grid lg:grid-cols-2`}>
    <div className="flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-16">
      <Link href="/" aria-label="ESOL Master home" className="self-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <Logo />
      </Link>
      <main className="flex flex-1 items-center justify-center py-10 sm:py-14">
        <div className="w-full max-w-[24rem]">
          {/* Enters once on load, like the home page hero. */}
          <h1 className="lp-rise font-display text-[1.5rem] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[1.75rem]">{title}</h1>
          <p className="lp-rise mt-1.5 text-[0.8125rem] font-medium leading-relaxed text-ink/70" style={d(80)}>{intro}</p>
          <div className="lp-rise mt-6" style={d(180)}>{children}</div>
          {footer && <p className="lp-rise mt-6 border-t border-ink/10 pt-5 text-sm text-ink/70" style={d(260)}>{footer}</p>}
        </div>
      </main>
      <p className="text-xs text-ink/70">© {new Date().getFullYear()} ESOL Master</p>
    </div>
    <Panel kind={kind} />
  </div>
);
