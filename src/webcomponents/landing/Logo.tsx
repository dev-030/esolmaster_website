import Image from "next/image";

// The book mark from the logo, with the name set in the page's own font so it matches the headings.
export const Logo = ({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) => (
  <span className={`inline-flex items-center ${compact ? "gap-2" : "gap-2.5"} ${className}`}>
    <Image
      src="/logo-mark.png"
      alt=""
      width={393}
      height={317}
      priority
      className={compact ? "h-[22px] w-auto" : "h-7 w-auto"}
    />
    <span
      className={`whitespace-nowrap font-display ${
        compact ? "text-[1.125rem]" : "text-[1.375rem]"
      } font-medium leading-none tracking-[-0.03em] text-ink dark:text-shell-ink`}
    >
      ESOL <span className="text-primary">Master</span>
    </span>
  </span>
);
