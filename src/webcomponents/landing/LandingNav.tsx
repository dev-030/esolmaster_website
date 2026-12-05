"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { gutter, primaryButton, wrap } from "./tokens";

const LINKS = [
  { href: "#mock-tests", label: "Exams" },
  { href: "#skills", label: "Skills" },
  { href: "#teachers", label: "Teachers" },
  { href: "#faq", label: "Questions" },
];

const focus = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

// One fixed, opaque bar with a hairline under it: the logo on the left edge, the words in the middle, the actions on the right edge.
export const LandingNav = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className={`sticky top-0 z-30 border-b border-ink/10 bg-white ${gutter}`}>
      <div className={`${wrap} flex h-14 items-center justify-between gap-6 lg:grid lg:h-[72px] lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]`}>
        <Link href="/" aria-label="ESOL Master home" className={`shrink-0 justify-self-start ${focus}`}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className={`lp-line mx-3 py-2 text-[0.9375rem] font-medium text-ink ${focus}`}>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4 justify-self-end">
          <Link href="/login" className={`lp-line hidden py-2 text-[0.9375rem] font-medium text-ink sm:inline-block ${focus}`}>Log in</Link>
          <div className="hidden lg:block"><Link href="/signup" className={`${primaryButton} !text-[0.9375rem]`}>Start practising free</Link></div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-ink/15 text-ink lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="-mx-[var(--gut)] border-t border-ink/10 bg-white px-[var(--gut)] pb-6 animate-in fade-in slide-in-from-top-2 duration-200 motion-reduce:animate-none lg:hidden">
          {[...LINKS, { href: "/login", label: "Log in" }].map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block border-b border-ink/10 py-3.5 text-lg text-ink">
              {link.label}
            </a>
          ))}
          <Link href="/signup" className={`${primaryButton} mt-6 w-full`}>Start practising free</Link>
        </nav>
      )}
    </header>
  );
};
