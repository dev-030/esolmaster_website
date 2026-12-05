"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface MainContentProps {
  children: React.ReactNode;
}

export const MainContent = ({ children }: MainContentProps) => {
  const pathname = usePathname();
  const isFullBleed = pathname?.startsWith("/assign-task/preview");

  return (
    <main
      className={cn(
        "flex-1 min-w-0",
        isFullBleed
          ? "overflow-hidden p-0"
          : "overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7",
      )}
    >
      {children}
    </main>
  );
};
