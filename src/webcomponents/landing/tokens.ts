/* One layout and type scale for the whole home page (nav, hero, every section, footer).
   The side gutter is the --gut variable on .lp-page (globals.css): 24px phone, 40px tablet, 80px wide. */
export const gutter = "px-[var(--gut)]";
export const wrap = "mx-auto w-full max-w-[80rem]";
export const section = `${gutter} py-14 sm:py-18 lg:py-24`;

// Supabase's scale (measured 2026-12-06): h1 46 (34 phone), section title 34 (26 phone), hero subtitle 16,
// text under a heading 15 (Supabase 14; one step up for language learners), card titles 16, body 15, nav and buttons 14. Headings stay
// Epilogue at 400 with tight tracking; card titles 500. Nothing is bold.
export const h1 = "font-display text-[clamp(2.125rem,2.5vw+1.2rem,2.875rem)] font-normal leading-[1.06] tracking-[-0.035em]";
export const h2 = "font-display text-[clamp(1.625rem,1.6vw+1rem,2.125rem)] font-normal leading-[1.12] tracking-[-0.03em] text-balance";
export const h3 = "font-display text-base font-medium leading-[1.35] tracking-[-0.01em]";
export const lead = "mt-3 max-w-xl text-[0.9375rem] leading-[1.6] text-ink/70";
export const handLabel = "font-hand text-[1.625rem] leading-none text-margin-red sm:text-[1.875rem]";
export const after = "mt-10 sm:mt-12";

// Buttons: 44px, 8px corners, no shadow; they step on hover and press on click. .lp-arrow adds the drawn arrow.
const button =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-5 text-sm font-medium transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const primaryButton = `${button} lp-arrow bg-primary text-white hover:bg-[#1d4ed8]`;
export const quietButton = `${button} border border-ink/20 bg-white text-ink hover:border-ink/40`;
export const inverseButton = `${button} lp-arrow bg-white text-ink hover:bg-[#dbe6fd]`;
