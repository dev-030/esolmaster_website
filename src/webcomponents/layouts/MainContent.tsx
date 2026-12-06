"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useRole } from "@/provider/RoleProvider";

interface MainContentProps {
  children: React.ReactNode;
}

export const MainContent = ({ children }: MainContentProps) => {
  const pathname = usePathname();
  const { role } = useRole();
  const isFullBleed = pathname?.startsWith("/assign-task/preview");
  // The activity builder and learner screens are frozen; never restyle them, even for an admin.
  const isFrozenActivity =
    pathname?.startsWith("/assign-task") ||
    pathname?.startsWith("/tasks") ||
    pathname?.startsWith("/classes");
  // Admin pages use the public site's face. Teacher/student and the activity screens keep Plex Sans.
  const isAdmin = role === "admin" && !isFrozenActivity;

  return (
    <main
      className={cn(
        "flex-1 min-w-0",
        isAdmin && !isFullBleed && "font-display admin-type",
        isFullBleed
          ? "overflow-hidden p-0"
          : "overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7",
      )}
    >
      {children}
    </main>
  );
};
