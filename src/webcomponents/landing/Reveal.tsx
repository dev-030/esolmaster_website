"use client";

import { useEffect, useRef, useState } from "react";

// Adds "is-in" once the block scrolls into view, which starts the .lp-* pen animations inside it (globals.css).
export const Reveal = ({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "figure" }) => {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      // Starts when the top of the block is a fifth of the way up the screen, whatever its height.
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref as never} className={`lp-reveal ${shown ? "is-in" : ""} ${className}`}>
      {children}
    </Tag>
  );
};
