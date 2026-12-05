/* One layout and type scale for the whole home page (nav, hero, every section, footer).
   The side gutter is the --gut variable on .lp-page (globals.css): 24px phone, 40px tablet, 80px wide. */
export const gutter = "px-[var(--gut)]";
export const wrap = "mx-auto w-full max-w-[80rem]";
export const section = `${gutter} py-16 sm:py-20 lg:py-28`;

// The design kit's scale (1440 / 390): h1 72/38, h2 48/30, card titles 20/18, lead 20/18, body 16.
// Headings are Epilogue at 400 with tight tracking; card titles 500. Nothing is bold.
export const h1 = "font-display text-[clamp(2.375rem,3.24vw+1.59rem,4.5rem)] font-normal leading-[1.04] tracking-[-0.035em]";
export const h2 = "font-display text-[clamp(1.875rem,1.72vw+1.46rem,3rem)] font-normal leading-[1.1] tracking-[-0.035em] text-balance";
export const h3 = "font-display text-lg font-medium leading-[1.3] tracking-[-0.01em] lg:text-xl";
export const lead = "mt-4 max-w-xl text-lg leading-normal text-ink/80 lg:text-xl";
export const handLabel = "font-hand text-[1.625rem] leading-none text-margin-red sm:text-[1.875rem]";
export const after = "mt-10 sm:mt-12";

// Buttons: 44px, 8px corners, no shadow; they step on hover and press on click. .lp-arrow adds the drawn arrow.
const button =
  "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-base font-medium transition-[background-color,border-color,color,transform] duration-200 hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const primaryButton = `${button} lp-arrow bg-primary text-white hover:bg-[#1d4ed8]`;
export const quietButton = `${button} border border-ink/20 bg-white text-ink hover:border-ink/40`;
export const inverseButton = `${button} lp-arrow bg-white text-ink hover:bg-[#dbe6fd]`;
