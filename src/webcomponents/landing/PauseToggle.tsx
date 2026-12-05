"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

// Pauses the moving parts of its section (a marquee keeps moving for longer than 5 s, so it needs a stop button).
export const PauseToggle = ({ label }: { label: string }) => {
  const [paused, setPaused] = useState(false);
  return (
    <button
      type="button"
      aria-pressed={paused}
      aria-label={paused ? `Play ${label}` : `Pause ${label}`}
      onClick={(event) => {
        event.currentTarget.closest("section")?.toggleAttribute("data-paused", !paused);
        setPaused(!paused);
      }}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-ink/15 bg-white text-ink transition-colors hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:hidden"
    >
      {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
};
