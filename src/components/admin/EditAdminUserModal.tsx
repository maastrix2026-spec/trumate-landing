/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ShieldCheck, X } from "lucide-react";
import {
  PERMISSION_DETAILS,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  ROLES,
  type AdminRole,
  type Permission,
  type PermissionMeta,
} from "@/lib/iam";

export interface EditableAdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  extraPermissions?: string[];
  isActive: boolean;
}

interface EditAdminUserModalProps {
  user: EditableAdminUser | null;
  isSelf: boolean;
  canManageRoles: boolean;
  onClose: () => void;
  onSaved: (email: string) => void;
}

const CATEGORIES: PermissionMeta["category"][] = [
  "Users & Access",
  "Catalog",
  "Orders",
  "System",
];

export default function EditAdminUserModal({
  user,
  isSelf,
  canManageRoles,
  onClose,
  onSaved,
}: EditAdminUserModalProps) {
  const [role, setRole] = useState<AdminRole>("viewer");
  const [extraPerms, setExtraPerms] = useState<Permission[]>([]);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const validRole = ROLES.includes(user.role as AdminRole)
      ? (user.role as AdminRole)
      : "viewer";
    const baseSet = new Set<string>(ROLE_PERMISSIONS[validRole] ?? []);
    const validPerms = new Set<string>(PERMISSIONS);

    const extras = (user.extraPermissions ?? []).filter(
      (p): p is Permission => validPerms.has(p) && !baseSet.has(p),
    );

    setRole(validRole);
    setExtraPerms(extras);
    setIsActive(user.isActive);
    setError(null);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [user, submitting, onClose]);

  const editableRoles: AdminRole[] = useMemo(
    () => (canManageRoles ? [...ROLES] : ROLES.filter((r) => r !== "superadmin")),
    [canManageRoles],
  );

  const baseRolePerms = useMemo<Permission[]>(
    () => ROLE_PERMISSIONS[role] ?? [],
    [role],
  );

  const groupedExtraPerms = useMemo(() => {
    if (role === "superadmin") return [];
    const baseSet = new Set<string>(baseRolePerms);
    const assignable = PERMISSIONS.filter((perm) => !baseSet.has(perm));

    return CATEGORIES.map((category) => ({
      category,
      items: assignable.filter(
        (perm) => PERMISSION_DETAILS[perm].category === category,
      ),
    })).filter((group) => group.items.length > 0);
  }, [role, baseRolePerms]);

  if (!user) return null;

  const handleRoleChange = (nextRole: AdminRole) => {
    setRole(nextRole);
    if (nextRole === "superadmin") {
      setExtraPerms([]);
      return;
    }
    const nextBase = new Set<string>(ROLE_PERMISSIONS[nextRole] ?? []);
    setExtraPerms((prev) => prev.filter((perm) => !nextBase.has(perm)));
  };

  const toggleExtraPerm = (perm: Permission) => {
    if (perm === "roles:manage" && !canManageRoles) return;
    setExtraPerms((prev) =>
      prev.includes(perm)
        ? prev.filter((item) => item !== perm)
        : [...prev, perm],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setError(null);

      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          extraPermissions: role === "superadmin" ? [] : extraPerms,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Failed to update user");
        return;
      }

      onSaved(data.user?.email || user.email);
      onClose();
    } catch {
      setError("Network error while saving changes");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-admin-user-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-[#1C3516]/10 text-[#1C3516]">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h2
                id="edit-admin-user-title"
                className="text-base font-semibold text-stone-900"
              >
                Edit Access — {user.name}
              </h2>
              <p className="text-xs text-stone-500">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="size-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Role & Account Status */}
          <div className="grid gap-4 rounded-xl border border-stone-200/80 bg-stone-50/60 p-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Role
              </label>
              <select
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 shadow-2xs focus:border-[#1C3516] focus:outline-none focus:ring-2 focus:ring-[#1C3516]/15"
              >
                {editableRoles.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col justify-center">
              <span className="mb-1.5 block text-xs font-semibold text-stone-700">
                Account Status
              </span>
              <label
                className={`inline-flex w-fit items-center gap-2.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                  isSelf
                    ? "cursor-not-allowed border-stone-200 bg-stone-100 text-stone-400"
                    : "cursor-pointer border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isActive}
                  disabled={isSelf}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 rounded accent-[#1C3516]"
                />
                <span>{isActive ? "Active account" : "Disabled account"}</span>
              </label>
              {isSelf && (
                <span className="mt-1 text-[11px] text-stone-400">
                  You cannot disable your own account.
                </span>
              )}
            </div>
          </div>

          {/* Default Permissions from Role */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-stone-700">
                Included by Role ({baseRolePerms.length})
              </p>
              <span className="text-[11px] text-stone-400">
                Automatic for {role}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 rounded-xl border border-stone-200 bg-stone-50/70 p-3 sm:grid-cols-2">
              {baseRolePerms.length > 0 ? (
                baseRolePerms.map((perm) => {
                  const meta = PERMISSION_DETAILS[perm];
                  return (
                    <div
                      key={perm}
                      className="rounded-lg border border-stone-200/90 bg-white px-3 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-stone-800">
                          {meta.label}
                        </span>
                        <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] text-stone-500">
                          {perm}
                        </code>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug text-stone-500">
                        {meta.description}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="col-span-full py-2 text-center text-xs text-stone-400">
                  No default permissions included for this role.
                </p>
              )}
            </div>
          </div>

          {/* Extra Permissions Grouped by Category */}
          {role !== "superadmin" && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-stone-700">
                  Extra Permissions ({extraPerms.length} added)
                </span>
                {extraPerms.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setExtraPerms([])}
                    className="text-xs font-medium text-stone-500 hover:text-stone-800"
                  >
                    Clear extra
                  </button>
                )}
              </div>

              <div className="max-h-72 space-y-3.5 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50/50 p-3.5">
                {groupedExtraPerms.map((group) => (
                  <div key={group.category} className="space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                      {group.category}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {group.items.map((perm) => {
                        const meta = PERMISSION_DETAILS[perm];
                        const checked = extraPerms.includes(perm);
                        const disabled =
                          perm === "roles:manage" && !canManageRoles;

                        return (
                          <label
                            key={perm}
                            className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
                              disabled
                                ? "cursor-not-allowed border-stone-200 bg-stone-100/80 opacity-60"
                                : checked
                                  ? "cursor-pointer border-[#1C3516] bg-[#1C3516]/8"
                                  : "cursor-pointer border-stone-200 bg-white hover:border-stone-300"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={disabled}
                              onChange={() => toggleExtraPerm(perm)}
                              className="mt-0.5 size-4 shrink-0 rounded accent-[#1C3516]"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`text-xs font-semibold ${
                                    checked ? "text-[#1C3516]" : "text-stone-800"
                                  }`}
                                >
                                  {meta.label}
                                </span>
                                <code className="shrink-0 font-mono text-[10px] text-stone-400">
                                  {perm}
                                </code>
                              </div>
                              <p className="mt-0.5 text-[11px] leading-snug text-stone-500">
                                {meta.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-stone-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#1C3516] px-4 py-2 text-sm font-medium text-white shadow-2xs transition-colors hover:bg-[#244620] disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}