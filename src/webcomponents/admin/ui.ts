// Shared look for admin pages (matches the admin dashboard). Shell tokens keep light and dark mode working.
const press =
  "transition-[background-color,border-color,color,transform] hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transform-none disabled:pointer-events-none disabled:opacity-50";

export const adminCard = "rounded-xl border border-shell-border bg-shell-surface";
export const adminCardHeader = "flex items-center justify-between gap-3 border-b border-shell-border px-5 py-4";
export const adminCardTitle = "text-[0.9375rem] font-medium text-shell-ink";
export const adminStatValue = "text-[2rem] font-medium leading-none tracking-[-0.02em] text-shell-ink tabular-nums";
export const adminBtnPrimary = `inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-ui font-medium text-white hover:bg-primary-hover sm:h-9 ${press}`;
export const adminBtnSecondary = `inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-shell-border bg-shell-surface px-3.5 text-ui font-medium text-shell-ink hover:bg-shell-subtle sm:h-9 ${press}`;
export const adminTooltip = "rounded-lg border border-shell-border bg-shell-surface px-3 py-2 text-xs text-shell-secondary shadow-sm";
export const adminChip = "inline-flex h-7 items-center gap-1.5 rounded-md border border-shell-border px-2.5 text-xs text-shell-secondary";
// Chart colours: brand blue and the reading green, readable on both themes.
export const CHART_BLUE = "#3b82f6";
export const CHART_GREEN = "#10b981";

export const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
