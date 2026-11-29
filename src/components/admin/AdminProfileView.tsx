"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAdminAuth } from "@/context/AdminAuthContext";
import {
  PERMISSION_DETAILS,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  type AdminRole,
  type Permission,
  type PermissionMeta,
} from "@/lib/iam";

const CATEGORIES: PermissionMeta["category"][] = [
  "Users & Access",
  "Catalog",
  "Orders",
  "System",
];

const ROLE_LABELS: Record<AdminRole, string> = {
  superadmin: "Super Admin",
  inventory_manager: "Inventory Manager",
  order_manager: "Order Manager",
  viewer: "Viewer",
  custom: "Custom Access",
};

const VALID_PERM_SET = new Set<string>(PERMISSIONS);

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AdminProfileView() {
  const { user, can, loading, refreshUser } = useAdminAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [filterMode, setFilterMode] = useState<"all" | "active">("all");

  const effectiveSet = useMemo(() => {
    const valid = (user?.permissions ?? []).filter((p): p is Permission =>
      VALID_PERM_SET.has(p),
    );
    return new Set<Permission>(valid);
  }, [user?.permissions]);

  const roleDefaultSet = useMemo(() => {
    if (!user) return new Set<Permission>();
    if (user.role === "superadmin") {
      return new Set<Permission>(PERMISSIONS);
    }
    const defaults =
      (ROLE_PERMISSIONS as Record<string, readonly Permission[]>)[user.role] ??
      [];
    return new Set<Permission>(defaults);
  }, [user]);

  const extraCount = useMemo(() => {
    let count = 0;
    for (const perm of effectiveSet) {
      if (!roleDefaultSet.has(perm)) count += 1;
    }
    return count;
  }, [effectiveSet, roleDefaultSet]);

  const categorizedMatrix = useMemo(() => {
    return CATEGORIES.map((category) => {
      const allInCat = PERMISSIONS.filter(
        (p) => PERMISSION_DETAILS[p].category === category,
      );
      const visible =
        filterMode === "active"
          ? allInCat.filter((p) => effectiveSet.has(p) || can(p))
          : allInCat;

      const activeInCat = allInCat.filter(
        (p) => effectiveSet.has(p) || can(p),
      ).length;

      return {
        category,
        items: visible,
        activeCount: activeInCat,
        totalCount: allInCat.length,
      };
    }).filter((group) => group.items.length > 0);
  }, [filterMode, effectiveSet, can]);

  const handleRefreshSession = async () => {
    try {
      setRefreshing(true);
      await refreshUser();
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-white" />
        <div className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-600">
        No active admin session found. Please sign in again.
      </div>
    );
  }

  const formattedRole =
    ROLE_LABELS[user.role as AdminRole] ?? user.role.replace(/_/g, " ");

  return (
    <div className="space-y-6">
      {/* Top Identity & Access Summary Strip */}
      <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#1C3516] text-sm font-semibold tracking-wide text-white">
              {getInitials(user.name) || "AD"}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-stone-900">
                  {user.name}
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-xs font-medium text-stone-700">
                  <ShieldCheck className="size-3.5 text-[#1C3516]" />
                  {formattedRole}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                  <span className="size-1.5 rounded-full bg-emerald-600" />
                  Active
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5 text-stone-400" />
                  {user.email}
                </span>
                <span className="text-stone-300">•</span>
                <span className="font-mono text-[11px] text-stone-400">
                  {user.id}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefreshSession}
            disabled={refreshing}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`size-3.5 text-stone-500 ${refreshing ? "animate-spin" : ""}`}
            />
            Sync session
          </button>
        </div>

        {/* Inline Metadata Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-stone-100 pt-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-stone-500">Role key:</span>
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[11px] text-stone-700">
              {user.role}
            </code>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-stone-500">Capabilities:</span>
            <span className="font-semibold text-stone-900 tabular-nums">
              {effectiveSet.size} of {PERMISSIONS.length} enabled
            </span>
          </div>

          {extraCount > 0 && (
            <div className="flex items-center gap-1.5 text-amber-800">
              <Sparkles className="size-3.5 text-amber-600" />
              <span className="font-medium">
                +{extraCount} custom override{extraCount > 1 ? "s" : ""}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Unified Capabilities & Permissions Directory */}
      <div className="rounded-2xl border border-stone-200/90 bg-white shadow-2xs">
        <div className="flex flex-col justify-between gap-3 border-b border-stone-100 p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              Permissions & Capabilities
            </h3>
            <p className="mt-0.5 text-xs text-stone-500">
              Actions permitted on your account based on your role and custom
              overrides.
            </p>
          </div>

          {/* Segmented Filter Control */}
          <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1 text-xs">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-all ${
                filterMode === "all"
                  ? "bg-white text-stone-900 shadow-2xs"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              All ({PERMISSIONS.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("active")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-all ${
                filterMode === "active"
                  ? "bg-white text-stone-900 shadow-2xs"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              Enabled ({effectiveSet.size})
            </button>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {categorizedMatrix.length === 0 ? (
            <div className="p-10 text-center text-sm text-stone-500">
              No active permissions assigned to this account.
            </div>
          ) : (
            categorizedMatrix.map((group) => (
              <section key={group.category} className="p-6">
                <div className="mb-3.5 flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    {group.category}
                  </h4>
                  <span className="text-xs font-medium text-stone-400 tabular-nums">
                    {group.activeCount}/{group.totalCount} active
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {group.items.map((perm) => {
                    const meta = PERMISSION_DETAILS[perm];
                    const allowed = effectiveSet.has(perm) || can(perm);
                    const isExtra = allowed && !roleDefaultSet.has(perm);

                    return (
                      <div
                        key={perm}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                          allowed
                            ? "border-stone-200/90 bg-white"
                            : "border-stone-100 bg-stone-50/60 opacity-65"
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-sm font-medium ${
                                allowed ? "text-stone-900" : "text-stone-500"
                              }`}
                            >
                              {meta.label}
                            </span>

                            {isExtra && (
                              <span className="rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                Extra Grant
                              </span>
                            )}
                          </div>

                          <p className="text-xs leading-relaxed text-stone-500">
                            {meta.description}
                          </p>

                          <code className="inline-block pt-0.5 font-mono text-[11px] text-stone-400">
                            {perm}
                          </code>
                        </div>

                        <div className="shrink-0 pt-0.5">
                          {allowed ? (
                            <span
                              title="Granted"
                              className="inline-flex size-6 items-center justify-center rounded-full bg-[#1C3516]/10 text-[#1C3516]"
                            >
                              <Check className="size-3.5 stroke-[2.5]" />
                            </span>
                          ) : (
                            <span
                              title="Restricted"
                              className="inline-flex size-6 items-center justify-center rounded-full bg-stone-100 text-stone-400"
                            >
                              <Lock className="size-3" />
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}