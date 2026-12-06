"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { TabKey, UserTabs } from "./UserTab";
import { User, UserRow } from "./UserRow";
import { Pagination, SectionHeading } from "@/webcomponents/reusable";
import { useGetAdminUsersQuery } from "@/api/admin/query";
import { getAdminUsers } from "@/api/admin/api";
import { Search, X } from "lucide-react";
import { CircleCheck, GraduationCap, School, UsersRound, type AppIcon } from "@/webcomponents/ui/icons";
import { adminCard, adminStatValue } from "../ui";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 10;

// Helper function to transform API response to User interface
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transformApiUser = (apiUser: any): User => ({
  id: apiUser.id,
  name: apiUser.name,
  email: apiUser.email,
  avatar: apiUser.avatarUrl,
  role: apiUser.role === "teacher" ? "Teacher" : apiUser.role === "student" ? "Student" : "Admin",
  subscription: apiUser.subscription ?? (apiUser.role === "teacher" ? { planName: "Free", planType: "FREE" } : null),
  status: apiUser.isActive ? "Active" : "Inactive",
  joined: new Date(apiUser.joinedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
  lastActive: apiUser.lastActive 
    ? getTimeAgo(new Date(apiUser.lastActive))
    : "Never",
  relatedInfo: apiUser.relatedInfo
});

// Helper function to get time ago string
const getTimeAgo = (date: Date): string => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };
  
  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    if (interval >= 1) {
      return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
    }
  }
  
  return "Just now";
};

export const Users = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<TabKey>("All");
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [cachedSummary, setCachedSummary] = useState<any>(null);

  // Debounce search input by 250ms to keep input responsive while avoiding spam requests
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Prefetch tabs on initial render so switching between All, Students, and Teachers is instant
  useEffect(() => {
    if (!debouncedSearch) {
      queryClient.prefetchQuery({
        queryKey: ['adminUsers', { page: 1, limit: PAGE_SIZE, role: undefined, search: undefined }],
        queryFn: () => getAdminUsers({ page: 1, limit: PAGE_SIZE }),
        staleTime: 1000 * 60 * 3,
      });
      queryClient.prefetchQuery({
        queryKey: ['adminUsers', { page: 1, limit: PAGE_SIZE, role: 'student', search: undefined }],
        queryFn: () => getAdminUsers({ page: 1, limit: PAGE_SIZE, role: 'student' }),
        staleTime: 1000 * 60 * 3,
      });
      queryClient.prefetchQuery({
        queryKey: ['adminUsers', { page: 1, limit: PAGE_SIZE, role: 'teacher', search: undefined }],
        queryFn: () => getAdminUsers({ page: 1, limit: PAGE_SIZE, role: 'teacher' }),
        staleTime: 1000 * 60 * 3,
      });
    }
  }, [queryClient, debouncedSearch]);
  
  // Get role filter based on active tab
  const getRoleFilter = (): "teacher" | "student" | "admin" | undefined => {
    if (activeTab === "Students") return "student";
    if (activeTab === "Teachers") return "teacher";
    return undefined;
  };
  
  // Fetch users from API
  const { 
    data: apiResponse, 
    isLoading, 
    isFetching,
    isError,
    refetch 
  } = useGetAdminUsersQuery({ 
    page, 
    limit: PAGE_SIZE,
    role: getRoleFilter(),
    search: debouncedSearch || undefined
  });

  // Preserve global summary across all tabs
  useEffect(() => {
    if (apiResponse?.summary) {
      setCachedSummary(apiResponse.summary);
    }
  }, [apiResponse?.summary]);

  const summary = apiResponse?.summary || cachedSummary;
  
  // Transform API data to User interface
  const users: User[] = apiResponse?.data?.map(transformApiUser) || [];
  const meta = apiResponse?.meta;
  const totalItems = meta?.total || 0;  
  const handleTabChange = (tab: TabKey) => {
    setActiveTab(tab);
    setPage(1); // Reset to first page when tab changes
  };
  
  const stats: { label: string; value?: number; icon: AppIcon }[] = [
    { label: "Total users", value: summary?.totalUsers, icon: UsersRound },
    { label: "Learners", value: summary?.totalStudents, icon: GraduationCap },
    { label: "Teachers", value: summary?.totalTeachers, icon: School },
    { label: "Active users", value: summary?.activeUsers, icon: CircleCheck },
  ];
  const th = "px-5 py-2.5 text-left text-xs font-medium text-shell-muted";
  const loadingRows = isLoading || (isFetching && users.length === 0);

  return (
    <div className="flex flex-col gap-6">
      <SectionHeading heading="Users" subheading="Learners, teachers and admins on the platform" />

      <section aria-label="User numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className={`${adminCard} p-5`}>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-shell-secondary">{label}</p>
              <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0 text-shell-muted" />
            </div>
            {summary ? (
              <p className={`mt-3 ${adminStatValue}`}>{value ?? 0}</p>
            ) : (
              <Skeleton className="mt-3 h-8 w-14 bg-shell-ink/10" />
            )}
          </div>
        ))}
      </section>

      <section className={`${adminCard} min-w-0 overflow-hidden`}>
        <div className="flex flex-col gap-3 border-b border-shell-border px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <UserTabs active={activeTab} onChange={handleTabChange} />
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-shell-muted" />
            <input
              type="search"
              aria-label="Search users"
              placeholder="Search by name or email"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="h-9 w-full rounded-lg border border-shell-border bg-shell-surface pl-9 pr-8 text-sm text-shell-ink placeholder:text-shell-muted transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 sm:w-72 [&::-webkit-search-cancel-button]:hidden"
            />
            {searchTerm && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchTerm("");
                  setPage(1);
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-shell-muted hover:text-shell-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {isError && !apiResponse ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-shell-ink">Couldn&apos;t load users</p>
            <button type="button" onClick={() => refetch()} className="mt-2 text-sm font-medium text-primary hover:underline">
              Try again
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-shell-border bg-shell-subtle/60">
                <tr>
                  <th className={th}>User</th>
                  <th className={th}>Role</th>
                  <th className={th}>Plan</th>
                  <th className={th}>Status</th>
                  <th className={th}>Joined</th>
                  <th className={th}>Last active</th>
                  <th className={th}><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-shell-border">
                {loadingRows ? (
                  Array.from({ length: PAGE_SIZE }, (_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-shell-ink/10" />
                          <div className="space-y-1.5">
                            <Skeleton className="h-3.5 w-28 bg-shell-ink/10" />
                            <Skeleton className="h-3 w-40 bg-shell-ink/10" />
                          </div>
                        </div>
                      </td>
                      {[16, 12, 14, 20, 16, 10].map((w, j) => (
                        <td key={j} className="px-5 py-3">
                          <Skeleton className="h-4 bg-shell-ink/10" style={{ width: w * 4 }} />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <p className="text-sm font-medium text-shell-ink">No users found</p>
                      {debouncedSearch && <p className="mt-1 text-sm text-shell-muted">Try another name or email.</p>}
                    </td>
                  </tr>
                ) : (
                  users.map((user) => <UserRow key={user.id} user={user} />)
                )}
              </tbody>
            </table>
          </div>
        )}

        {totalItems > PAGE_SIZE && (
          <Pagination
            page={page}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
            className="rounded-b-xl border-t border-shell-border bg-transparent"
          />
        )}
      </section>
    </div>
  );
};
