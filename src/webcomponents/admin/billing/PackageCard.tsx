import { Pencil, Check } from "lucide-react";
import { Star } from "@/webcomponents/ui/icons";
import { adminBtnSecondary, adminCard } from "../ui";
import { AdminPlan } from "@/types/payment";

export type BillingPackage = AdminPlan;

const formatPrice = (value: number) =>
  (value / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const PackageCard = ({
  pkg,
  onEdit,
  onManagePremiumTasks,
}: {
  pkg: BillingPackage;
  onEdit?: () => void;
  onManagePremiumTasks?: () => void;
}) => {
  const subs = pkg._count?.subscriptions ?? 0;
  return (
    <div className={`${adminCard} flex flex-col`}>
      <div className="flex-1 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[0.9375rem] font-medium text-shell-ink">{pkg.name}</h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-shell-muted">
              <span className={`h-1.5 w-1.5 rounded-full ${pkg.isActive ? "bg-emerald-500" : "bg-shell-muted"}`} />
              {pkg.isActive ? "Active" : "Hidden"} · {subs} subscriber{subs === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <p className="mt-4">
          <span className="text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-shell-ink tabular-nums">${formatPrice(pkg.monthlyPrice)}</span>
          <span className="ml-1 text-sm text-shell-muted">a month</span>
        </p>
        <p className="mt-1 text-xs text-shell-muted tabular-nums">${formatPrice(pkg.annualPrice)} a year</p>

        <ul className="mt-4 space-y-2 border-t border-shell-border pt-4 text-sm text-shell-secondary">
          {[
            [pkg.maxClasses, "classes"],
            [pkg.maxStudentsPerClass, "learners per class"],
            [pkg.maxScheduledTasksInClass, "assigned activities per class"],
          ].map(([n, label]) => (
            <li key={label} className="flex items-center gap-2">
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span><span className="font-medium text-shell-ink tabular-nums">{n}</span> {label}</span>
            </li>
          ))}
        </ul>
      </div>

      {(onEdit || onManagePremiumTasks) && (
        <div className="flex gap-2 border-t border-shell-border px-5 py-3">
          {onEdit && (
            <button type="button" onClick={onEdit} className={adminBtnSecondary}>
              <Pencil strokeWidth={1.75} className="h-3.5 w-3.5 text-shell-muted" />
              Edit
            </button>
          )}
          {onManagePremiumTasks && pkg.type !== "FREE" && (
            <button type="button" onClick={onManagePremiumTasks} className={adminBtnSecondary}>
              <Star strokeWidth={1.75} className="h-3.5 w-3.5 text-shell-muted" />
              Premium activities
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const PackageCardSkeleton = () => (
  <div className={`${adminCard} space-y-4 p-5`}>
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-shell-subtle animate-pulse" />
      <div className="space-y-1.5">
        <div className="h-4 w-20 bg-shell-subtle rounded animate-pulse" />
        <div className="h-3 w-16 bg-shell-subtle rounded animate-pulse" />
      </div>
    </div>
    <div className="h-7 w-32 bg-shell-subtle rounded animate-pulse" />
    <div className="border-t border-shell-border pt-3 space-y-2.5">
      <div className="h-3 w-3/4 bg-shell-subtle rounded animate-pulse" />
      <div className="h-3 w-2/3 bg-shell-subtle rounded animate-pulse" />
      <div className="h-3 w-1/2 bg-shell-subtle rounded animate-pulse" />
    </div>
    <div className="flex items-center justify-between pt-4 border-t border-shell-border">
      <div className="h-5 w-14 bg-shell-subtle rounded animate-pulse" />
      <div className="h-3 w-16 bg-shell-subtle rounded animate-pulse" />
    </div>
  </div>
);
