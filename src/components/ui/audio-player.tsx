"use client";

import { useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

const clock = (seconds: number) =>
  Number.isFinite(seconds) && seconds > 0
    ? `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`
    : "0:00";

/** The app's audio player: replaces the browser's grey one so it matches light and dark mode. */
export function AudioPlayer({
  src,
  autoPlay,
  preload = "metadata",
  className,
  label = "Recording",
}: {
  src: string;
  autoPlay?: boolean;
  preload?: "none" | "metadata" | "auto";
  className?: string;
  label?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  const toggle = () => {
    const element = audio.current;
    if (!element) return;
    if (element.paused) void element.play().catch(() => undefined);
    else element.pause();
  };

  const readDuration = () => {
    const value = audio.current?.duration ?? 0;
    if (Number.isFinite(value)) setDuration(value);
  };

  const progress = duration ? Math.min(100, (current / duration) * 100) : 0;

  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border border-shell-border bg-shell-subtle py-1.5 pl-1.5 pr-3",
        className,
      )}
    >
      <audio
        ref={audio}
        src={src}
        preload={preload}
        autoPlay={autoPlay}
        muted={muted}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onEmptied={() => {
          // A new recording replaced the old one.
          setPlaying(false);
          setCurrent(0);
          setDuration(0);
        }}
        onLoadedMetadata={readDuration}
        onDurationChange={readDuration}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${label.toLowerCase()}` : `Play ${label.toLowerCase()}`}
        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
      </button>
      <div className="relative flex h-4 min-w-0 flex-1 items-center">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-shell-border">
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
        <input
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={Math.min(current, duration || 0)}
          disabled={!duration}
          onChange={(event) => {
            const value = Number(event.target.value);
            if (audio.current) audio.current.currentTime = value;
            setCurrent(value);
          }}
          aria-label={`${label} position`}
          className="absolute inset-0 w-full cursor-pointer opacity-0 disabled:cursor-default"
        />
      </div>
      <span className="font-figure shrink-0 text-xs tabular-nums text-shell-secondary">
        {clock(current)} / {clock(duration)}
      </span>
      <button
        type="button"
        onClick={() => setMuted((value) => !value)}
        aria-label={muted ? "Unmute" : "Mute"}
        className="grid size-7 shrink-0 place-items-center rounded-md text-shell-muted transition-colors hover:bg-shell-surface hover:text-shell-ink"
      >
        {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
      </button>
    </div>
  );
}
