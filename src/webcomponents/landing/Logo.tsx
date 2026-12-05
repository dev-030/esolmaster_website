import Image from "next/image";

// The book mark from the logo, with the name set in the page's own font so it matches the headings.
export const Logo = ({ className = "" }: { className?: string }) => (
  <span className={`inline-flex items-center gap-2.5 ${className}`}>
    <Image src="/logo-mark.png" alt="" width={393} height={317} priority className="h-7 w-auto" />
    <span className="font-display text-[1.375rem] font-medium leading-none tracking-[-0.03em] text-ink">
      ESOL <span className="text-primary">Master</span>
    </span>
  </span>
);
