import React from "react";
import { cn } from "@/lib/utils";

export const SectionHeading = ({
  heading,
  subheading,
  className = "",
  headingClassName,
  subheadingClassName,
  action,
}: {
  heading: string;
  subheading?: string;
  className?: string;
  headingClassName?: string;
  subheadingClassName?: string;
  action?: React.ReactNode;
}) => (
  <div className={cn("flex items-start justify-between", className)}>
    <div>
      <h1 className={cn("text-page font-medium tracking-[-0.02em] text-shell-ink", headingClassName)}>
        {heading}
      </h1>
      {subheading && (
        <p className={cn("mt-1 text-[0.9375rem] font-normal text-shell-secondary", subheadingClassName)}>
          {subheading}
        </p>
      )}
    </div>
    {action && <div>{action}</div>}
  </div>
);