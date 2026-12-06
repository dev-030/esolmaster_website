"use client";

import {
  Bell,
  ChevronDown,
  UserRound,
  LogOut,
  Trophy,
  CheckSquare,
  Clock,
  CreditCard,
  AlertCircle,
  Loader2,
  Moon,
  Sun,
  Zap,
} from "lucide-react";
import { useTheme } from "next-themes";
import { MobileMenuButton } from "./Sidebaar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { useRole } from "@/provider/RoleProvider";
import { useRouter } from "next/navigation";
import { useGetMyProfileQuery, useSignOutMutation } from "@/api/auth";
import {
  useGetMyNotifications,
  useGetUnreadNotificationCount,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/api/notification";
import { AppNotification, NotificationType } from "@/types/notification";
import { formatDistanceToNow } from "date-fns";

type Role = "admin" | "student" | "teacher";

const ICON: Record<NotificationType, React.ReactNode> = {
  TASK_OPENED: <CheckSquare className="w-4 h-4 text-primary" />,
  TASK_ENDING_SOON: <Clock className="w-4 h-4 text-amber-500" />,
  SUBSCRIPTION_EXPIRING: <CreditCard className="w-4 h-4 text-red-500" />,
  BADGE_EARNED: <Trophy className="w-4 h-4 text-yellow-500" />,
  GENERAL: <AlertCircle className="w-4 h-4 text-slate-400" />,
};

const ICON_BG: Record<NotificationType, string> = {
  TASK_OPENED: "bg-primary/10",
  TASK_ENDING_SOON: "bg-amber-500/10",
  SUBSCRIPTION_EXPIRING: "bg-red-500/10",
  BADGE_EARNED: "bg-yellow-500/10",
  GENERAL: "bg-shell-subtle",
};

const NotificationDropdown = () => {
  const { data: unread } = useGetUnreadNotificationCount();
  const { data: list, isLoading } = useGetMyNotifications(1, 8);
  const { mutate: markRead } = useMarkNotificationReadMutation();
  const { mutate: markAllRead } = useMarkAllNotificationsReadMutation();

  const unreadCount = unread?.unreadCount ?? 0;
  const notifications = list?.data ?? [];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Notifications" className="relative flex h-9 w-9 items-center justify-center rounded-lg text-shell-secondary outline-none transition-colors hover:bg-shell-subtle hover:text-shell-ink focus-visible:ring-2 focus-visible:ring-primary/40">
        <Bell strokeWidth={1.75} className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-shell-surface" />
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 overflow-hidden rounded-xl border border-shell-border bg-shell-surface p-0 shadow-lg">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-shell-border px-4 py-3">
          <span className="text-sm font-semibold text-shell-ink">
            Notifications
          </span>
          {unreadCount > 0 && (
            <span
              className="cursor-pointer text-xs font-medium text-primary hover:underline"
              onClick={(e) => {
                e.stopPropagation();
                markAllRead();
              }}
            >
              Mark all read
            </span>
          )}
        </div>

        {/* List */}
        <div className="max-h-96 divide-y divide-shell-border overflow-y-auto">
          {isLoading && (
            <div className="flex justify-center py-6">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
          )}
          {!isLoading && notifications.length === 0 && (
            <p className="py-8 text-center text-ui text-shell-muted">
              You&apos;re all caught up.
            </p>
          )}
          {notifications.map((notif: AppNotification) => (
            <DropdownMenuItem
              key={notif.id}
              className="flex items-start gap-3 px-4 py-3 cursor-pointer focus:bg-shell-subtle rounded-none"
              onClick={() => {
                if (!notif.isRead) markRead(notif.id);
              }}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${ICON_BG[notif.type]}`}
              >
                {ICON[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs leading-snug ${notif.isRead ? "text-shell-secondary font-normal" : "text-shell-ink font-semibold"}`}
                >
                  {notif.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-shell-muted">
                  {notif.message}
                </p>
                <p className="mt-1 text-overline text-shell-muted">
                  {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                </p>
              </div>
              {!notif.isRead && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
              )}
            </DropdownMenuItem>
          ))}
        </div>

        <DropdownMenuSeparator className="m-0 bg-shell-border" />

        <DropdownMenuItem className="rounded-none p-0 focus:bg-shell-subtle">
          <Link
            href="/notification"
            className="flex items-center justify-center gap-1.5 py-2.5 text-ui font-medium text-primary w-full cursor-pointer"
          >
            View all notifications
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      aria-label="Switch between light and dark mode"
      title="Light / dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-shell-secondary transition-colors hover:bg-shell-subtle hover:text-shell-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      {/* CSS picks the icon, so server and client render the same markup. */}
      <Moon strokeWidth={1.75} className="h-[18px] w-[18px] dark:hidden" />
      <Sun strokeWidth={1.75} className="hidden h-[18px] w-[18px] dark:block" />
    </button>
  );
};

export const Navbar = () => {
  const router = useRouter();
  const { role } = useRole();
  const { mutate: signOut } = useSignOutMutation();
  const { data: myProfile } = useGetMyProfileQuery();
  if (!role) return null;

  const profileRoute =
    {
      admin: "/admin_profile",
      teacher: "/profile_teacher",
      student: "/profile",
    }[role as Role] ?? "/profile";

  const userInitials =
    `${myProfile?.firstName?.charAt(0) ?? ""}${myProfile?.lastName?.charAt(0) ?? ""}`.toUpperCase() || "U";
  const fullName = `${myProfile?.firstName ?? ""} ${myProfile?.lastName ?? ""}`.trim();

  return (
    <header className="font-display sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b lg:h-[72px] border-shell-border bg-shell-surface/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <MobileMenuButton />

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        {role === "student" && (
          <div className="mr-1 flex items-center gap-1.5 rounded-full bg-shell-accent px-3 py-1 text-xs font-semibold text-primary">
            <Zap className="h-3.5 w-3.5 fill-primary" />
            <span className="font-figure">{myProfile?.totalXp || 0}</span> XP
          </div>
        )}

        <ThemeToggle />
        <NotificationDropdown />

        <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-shell-border" />

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-1.5 outline-none transition-colors hover:bg-shell-subtle focus-visible:ring-2 focus-visible:ring-primary/40 cursor-pointer">
            <Avatar className="h-8 w-8 rounded-full">
              <AvatarFallback className="bg-primary text-xs font-semibold text-white">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden text-left sm:block">
              <span className="block max-w-[140px] truncate text-sm font-semibold leading-tight text-shell-ink">{fullName || "Account"}</span>
              <span className="block text-xs capitalize leading-tight text-shell-muted">{role}</span>
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-shell-muted" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl border border-shell-border bg-shell-surface p-1.5 shadow-lg">
            <div className="mb-1 border-b border-shell-border px-2.5 py-2">
              <p className="truncate text-ui font-semibold text-shell-ink">{fullName}</p>
              <p className="truncate text-xs text-shell-muted">{myProfile?.email}</p>
            </div>
            <DropdownMenuItem className="cursor-pointer rounded-lg focus:bg-shell-subtle">
              <Link href={profileRoute} className="flex w-full items-center gap-2 text-ui font-medium text-shell-ink">
                <UserRound strokeWidth={1.75} className="h-4 w-4 text-shell-muted" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-1 bg-shell-border" />
            <DropdownMenuItem
              onClick={() =>
                signOut(undefined, {
                  onSuccess: () => {
                    router.refresh();
                    router.push("/login");
                  },
                })
              }
              className="cursor-pointer rounded-lg text-ui font-medium text-rose-600 focus:bg-rose-500/10 focus:text-rose-600"
            >
              <LogOut strokeWidth={1.75} className="mr-2 h-4 w-4" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};
