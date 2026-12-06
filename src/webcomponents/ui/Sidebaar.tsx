"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import {
  LayoutGrid,
  UsersRound,
  Library,
  Folder,
  ClipboardCheck,
  TrendingUp,
  BadgePoundSterling,
  ChartPie,
  FileText,
  Award,
  BookOpenCheck,
  School,
  GraduationCap,
  LogOut,
  Settings,
  LifeBuoy,
  Zap,
  Star,
  Shield,
  ArrowRight,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRole } from "@/provider/RoleProvider";
import { Logo } from "@/webcomponents/landing/Logo";
import { useTeacherSubscription } from "@/provider/SubscriptionProvider";
import { useGetMyProfileQuery, useSignOutMutation } from "@/api/auth";
import { toast } from "sonner";

type Role = "admin" | "student" | "teacher";
type NavItem = { name: string; href: string; icon: LucideIcon };

// One icon per idea, so no two items look alike.
const MENU_CONFIG: Record<Role, { items: NavItem[]; settingsHref: string }> = {
  student: {
    settingsHref: "/profile",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
      { name: "Browse tasks", href: "/tasks", icon: BookOpenCheck },
      { name: "Classes", href: "/classes", icon: School },
      { name: "Mock exams", href: "/practice/mock-tests", icon: ClipboardCheck },
      { name: "My progress", href: "/progress", icon: TrendingUp },
      { name: "Badges", href: "/badges", icon: Award },
    ],
  },
  teacher: {
    settingsHref: "/profile_teacher",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
      { name: "Activity library", href: "/content-library", icon: Library },
      { name: "Classes", href: "/classes", icon: School },
      { name: "Students", href: "/students", icon: GraduationCap },
      { name: "Reports", href: "/report", icon: FileText },
    ],
  },
  admin: {
    settingsHref: "/admin_profile",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
      { name: "User management", href: "/users", icon: UsersRound },
      { name: "Content library", href: "/content-library", icon: Folder },
      { name: "Mock tests", href: "/mock-tests", icon: ClipboardCheck },
      { name: "Performance", href: "/perfomance", icon: TrendingUp },
      { name: "Packages", href: "/packages", icon: BadgePoundSterling },
      { name: "Analytics", href: "/analysis", icon: ChartPie },
      { name: "Reports", href: "/admin_reports", icon: FileText },
      { name: "Badges", href: "/badges", icon: Award },
    ],
  },
};

const ROLE_LABEL: Record<Role, string> = { admin: "Admin", teacher: "Teacher", student: "Learner" };

// Mobile drawer state, shared by the navbar's menu button and the sidebar.
const SidebarContext = createContext<{ open: boolean; setOpen: (open: boolean) => void }>({
  open: false,
  setOpen: () => {},
});

export const SidebarProvider = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return <SidebarContext.Provider value={{ open, setOpen }}>{children}</SidebarContext.Provider>;
};

export const MobileMenuButton = () => {
  const { setOpen } = useContext(SidebarContext);
  return (
    <button
      type="button"
      aria-label="Open menu"
      onClick={() => setOpen(true)}
      className="-ml-1.5 flex h-9 w-9 items-center justify-center rounded-lg text-shell-secondary transition-colors hover:bg-shell-subtle hover:text-shell-ink lg:hidden"
    >
      <Menu strokeWidth={1.75} className="h-5 w-5" />
    </button>
  );
};

const NavLink = ({
  href,
  icon: Icon,
  label,
  active,
  onNavigate,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  active: boolean;
  onNavigate: () => void;
}) => (
  <Link
    href={href}
    onClick={onNavigate}
    aria-current={active ? "page" : undefined}
    className={cn(
      "group relative flex h-11 items-center gap-3 rounded-lg px-3 text-[0.9375rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
      active ? "bg-shell-accent text-primary-hover dark:text-blue-300" : "text-shell-secondary hover:bg-shell-subtle hover:text-shell-ink"
    )}
  >
    {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-primary" />}
    <Icon
      strokeWidth={1.75}
      className={cn(
        "h-[18px] w-[18px] shrink-0 transition-colors",
        active ? "text-primary-hover dark:text-blue-300" : "text-shell-secondary group-hover:text-shell-ink"
      )}
    />
    <span className="truncate">{label}</span>
  </Link>
);

const TeacherPlanCard = () => {
  const { planType, isPro, isBasic, limits, usage, openUpgradeModal } = useTeacherSubscription();
  const Icon = isPro ? Zap : isBasic ? Star : Shield;
  const maxClasses = limits.maxClasses || 1;
  const classPct = Math.min(100, Math.round((usage.classesCount / maxClasses) * 100));

  return (
    <div className="mb-2 rounded-xl border border-shell-border bg-shell-subtle p-3">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-shell-accent text-primary">
          <Icon strokeWidth={1.75} className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-ui font-semibold leading-tight text-shell-ink">
            {isPro ? "Pro plan" : isBasic ? "Basic plan" : "Free plan"}
          </p>
          <p className="text-xs text-shell-muted">
            <span className="font-figure text-shell-secondary">{usage.classesCount}</span> of {limits.maxClasses} classes
          </p>
        </div>
        <span className="sr-only">{planType}</span>
      </div>
      <div
        className="my-2.5 h-1.5 w-full overflow-hidden rounded-full bg-shell-border"
        role="progressbar"
        aria-label="Classes used"
        aria-valuenow={classPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${classPct}%` }} />
      </div>
      {isPro ? (
        <Link
          href="/profile_teacher/billing_info"
          className="flex h-8 w-full items-center justify-center rounded-lg border border-shell-border bg-shell-surface text-xs font-medium text-shell-ink transition-colors hover:bg-shell-subtle"
        >
          Manage subscription
        </Link>
      ) : (
        <button
          type="button"
          onClick={() =>
            openUpgradeModal("Upgrade Your Classroom", "Create more classes, enroll more students, and unlock all premium activities.")
          }
          className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Upgrade to Pro
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};

const SidebarContent = ({ onNavigate, onClose }: { onNavigate: () => void; onClose?: () => void }) => {
  const { role } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const { data: me } = useGetMyProfileQuery();
  const { mutateAsync: signOut, isPending: isSignOutPending } = useSignOutMutation();
  const safeRole: Role = role === "admin" || role === "teacher" ? role : "student";
  const config = MENU_CONFIG[safeRole];

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const initials = `${me?.firstName?.charAt(0) ?? ""}${me?.lastName?.charAt(0) ?? ""}`.toUpperCase() || "U";

  const handleLogout = async () => {
    try {
      await signOut();
      toast.success("Logged out");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Couldn't log out. Try again.");
    }
  };

  return (
    <div className="flex h-full flex-col font-display">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-shell-border px-3 lg:h-[72px]">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="ESOL Master dashboard"
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Logo />
        </Link>
        {onClose ? (
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-shell-muted hover:bg-shell-subtle hover:text-shell-ink"
          >
            <X strokeWidth={1.75} className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <span className="rounded-md border border-shell-border px-1.5 py-0.5 text-overline font-medium text-shell-secondary">
            {ROLE_LABEL[safeRole]}
          </span>
        )}
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-0.5">
          {config.items.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.name}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-shell-border p-3">
        {safeRole === "teacher" && <TeacherPlanCard />}
        <div className="space-y-0.5">
          <NavLink
            href={config.settingsHref}
            icon={Settings}
            label="Settings"
            active={isActive(config.settingsHref)}
            onNavigate={onNavigate}
          />
          {safeRole === "student" && (
            <NavLink href="/help" icon={LifeBuoy} label="Help & support" active={isActive("/help")} onNavigate={onNavigate} />
          )}
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-xl border border-shell-border p-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui font-semibold leading-tight text-shell-ink">
              {me ? `${me.firstName ?? ""} ${me.lastName ?? ""}`.trim() || "Your account" : "Your account"}
            </p>
            <p className="truncate text-xs text-shell-muted">{me?.email ?? ROLE_LABEL[safeRole]}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isSignOutPending}
            aria-label="Log out"
            title="Log out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
          >
            <LogOut strokeWidth={1.75} className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const Sidebar = () => {
  const { open, setOpen } = useContext(SidebarContext);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <>
      <aside className="sticky left-0 top-0 z-30 hidden h-screen w-[256px] shrink-0 select-none border-r border-shell-border bg-shell-surface lg:block">
        <SidebarContent onNavigate={() => {}} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] motion-safe:animate-in motion-safe:fade-in"
          />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-shell-border bg-shell-surface shadow-xl motion-safe:animate-in motion-safe:slide-in-from-left motion-safe:duration-200">
            <SidebarContent onNavigate={close} onClose={close} />
          </div>
        </div>
      )}
    </>
  );
};
