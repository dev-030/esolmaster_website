'use client';

import { useState } from "react";
import { CreditCard, Plus, Star, UsersRound, Zap } from "@/webcomponents/ui/icons";
import { SectionHeading } from "@/webcomponents/reusable";
import { adminBtnPrimary, adminCard } from "../ui";
import { SubscribersTable } from "./SubscriberTable";
import { PackageCard, PackageCardSkeleton, type BillingPackage } from "./PackageCard";
import { PackageDialog } from "./PackageForm";
import { PremiumTasksDialog } from "./PremiumTasksDialog";
import { StatCard } from "./StatCard";
import { useGetAdminBillingOverview, useGetAdminPlans } from "@/api/payment";

export const AdminBillingManager = () => {
  const { data: adminBillingOverview, isLoading: isLoadingOverview } = useGetAdminBillingOverview();
  const { data: adminPlans, isLoading: isLoadingPlans } = useGetAdminPlans();

  const [editingPkg, setEditingPkg] = useState<BillingPackage | null>(null);
  const [creatingPkg, setCreatingPkg] = useState(false);
  const [managingPkg, setManagingPkg] = useState<BillingPackage | null>(null);

  // Stats
  const revenue = adminBillingOverview?.revenue;
  const paidSubscribers = adminBillingOverview?.paidSubscribers;
  const basicPlanSubscribers = adminBillingOverview?.planSubscribers?.basic;
  const proPlanSubscribers = adminBillingOverview?.planSubscribers?.pro;
  const packages: BillingPackage[] = adminPlans ?? [];

  const formattedRevenue = `$${((revenue?.currentMonth || 0) / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading heading="Packages" subheading="Teacher plans, prices and who subscribes" />
        <button type="button" className={adminBtnPrimary} onClick={() => setCreatingPkg(true)}>
          <Plus strokeWidth={2} className="h-4 w-4" />
          New package
        </button>
      </div>

      <section aria-label="Subscription numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Revenue this month" value={formattedRevenue} change={revenue?.percentageChange} icon={CreditCard} isLoading={isLoadingOverview} />
        <StatCard label="Paid subscribers" value={paidSubscribers?.currentMonth || 0} change={paidSubscribers?.percentageChange} icon={UsersRound} isLoading={isLoadingOverview} />
        <StatCard label="Basic plan" value={basicPlanSubscribers?.currentMonth || 0} change={basicPlanSubscribers?.percentageChange} icon={Star} isLoading={isLoadingOverview} />
        <StatCard label="Pro plan" value={proPlanSubscribers?.currentMonth || 0} change={proPlanSubscribers?.percentageChange} icon={Zap} isLoading={isLoadingOverview} />
      </section>

      {/* Packages Section */}
      <div className="space-y-3">
        <h2 className="text-[0.9375rem] font-medium text-shell-ink">
          Plans{!isLoadingPlans && <span className="ml-2 font-normal text-shell-muted tabular-nums">{packages.length}</span>}
        </h2>

        {isLoadingPlans ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <PackageCardSkeleton />
            <PackageCardSkeleton />
            <PackageCardSkeleton />
          </div>
        ) : packages.length === 0 ? (
          <div className={`${adminCard} p-8 text-center`}>
            <p className="text-sm font-medium text-shell-ink">No plans yet</p>
            <p className="mt-1 text-sm text-shell-muted">Create a package so teachers can subscribe.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                onEdit={() => setEditingPkg(pkg)}
                onManagePremiumTasks={() => setManagingPkg(pkg)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Subscribers Section */}
      <div className="space-y-3">
        <SubscribersTable packages={packages} />
      </div>

      {/* Dialogs */}
      <PackageDialog
        pkg={null}
        open={creatingPkg}
        onClose={() => setCreatingPkg(false)}
      />
      <PackageDialog
        pkg={editingPkg}
        open={!!editingPkg}
        onClose={() => setEditingPkg(null)}
      />
      <PremiumTasksDialog
        pkg={managingPkg}
        open={!!managingPkg}
        onClose={() => setManagingPkg(null)}
      />
    </div>
  );
};
