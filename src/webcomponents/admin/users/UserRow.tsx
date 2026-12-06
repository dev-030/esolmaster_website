import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string | null;
  role: "Student" | "Teacher" | "Admin";
  subscription?: {
    planName: string;
    planType: string;
    billingCycle?: string;
    billingStatus?: string;
  } | null;
  status: "Active" | "Inactive";
  joined: string; // e.g. 6 Dec 2026
  lastActive: string; // time-ago string or "Never"
  relatedInfo?: {
    username?: string;
    level?: number;
    totalXp?: number;
    subject?: string;
    institution?: string;
    enrolledClasses?: number;
    tasksCreated?: number;
  };
}

export const badge = "inline-flex h-6 items-center gap-1.5 rounded-md border border-shell-border px-2 text-xs font-medium text-shell-secondary";
const td = "px-5 py-3 text-sm text-shell-secondary";
const ROLE_LABEL: Record<User["role"], string> = { Student: "Learner", Teacher: "Teacher", Admin: "Admin" };

const initials = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

export const UserRow = ({ user }: { user: User }) => {
  const plan = user.subscription?.planType;
  const detail =
    user.role === "Student" && user.relatedInfo?.level
      ? `Level ${user.relatedInfo.level}`
      : user.role === "Teacher"
        ? user.relatedInfo?.subject
        : undefined;

  return (
    <tr className="transition-colors hover:bg-shell-subtle/60">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8 shrink-0">
            {user.avatar && <AvatarImage src={user.avatar} alt="" />}
            <AvatarFallback className="bg-shell-subtle text-xs font-medium text-shell-secondary">{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-shell-ink">{user.name}</p>
            <p className="truncate text-xs text-shell-muted">
              {user.email}
              {detail && <> · {detail}</>}
            </p>
          </div>
        </div>
      </td>
      <td className={td}>
        <span className={badge}>{ROLE_LABEL[user.role]}</span>
      </td>
      <td className={td}>
        {user.role !== "Teacher" ? (
          <span className="text-shell-muted">—</span>
        ) : plan === "PRO" || plan === "BASIC" ? (
          <span className={`${badge} border-primary/25 bg-shell-accent text-primary-hover dark:text-blue-300`}>{plan === "PRO" ? "Pro" : "Basic"}</span>
        ) : (
          <span className={badge}>Free</span>
        )}
      </td>
      <td className={td}>
        <span className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${user.status === "Active" ? "bg-emerald-500" : "bg-shell-muted"}`} />
          {user.status}
        </span>
      </td>
      <td className={`${td} whitespace-nowrap tabular-nums`}>{user.joined}</td>
      <td className={`${td} whitespace-nowrap`}>{user.lastActive}</td>
      <td className="px-5 py-3 text-right">
        {user.role !== "Admin" && (
          <Link
            href={`/users/${user.id}`}
            aria-label={`View ${user.name}`}
            className="inline-flex h-8 items-center rounded-md px-2.5 text-sm font-medium text-shell-secondary transition-colors hover:bg-shell-subtle hover:text-shell-ink focus-visible:outline-2 focus-visible:outline-primary"
          >
            View
          </Link>
        )}
      </td>
    </tr>
  );
};
