'use client';

export type TabKey = "All" | "Students" | "Teachers";

const TABS: { key: TabKey; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Students", label: "Learners" },
  { key: "Teachers", label: "Teachers" },
];

// Segmented control, like Supabase's filters.
export const UserTabs = ({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) => (
  <div role="tablist" aria-label="Filter users" className="inline-flex rounded-lg border border-shell-border bg-shell-subtle p-0.5">
    {TABS.map(({ key, label }) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={active === key}
        onClick={() => onChange(key)}
        className={`h-8 rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
          active === key ? "bg-shell-surface text-shell-ink shadow-sm" : "text-shell-secondary hover:text-shell-ink"
        }`}
      >
        {label}
      </button>
    ))}
  </div>
);
