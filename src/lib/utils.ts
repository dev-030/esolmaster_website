import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Our own font sizes from globals.css. Without this, tailwind-merge reads them as colours
// and drops them next to a colour class (e.g. "text-page text-shell-ink" lost its size).
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["body", "small", "overline", "ui", "page"] }] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
