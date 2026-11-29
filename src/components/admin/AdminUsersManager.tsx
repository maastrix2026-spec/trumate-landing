/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, SlidersHorizontal, UserCog } from "lucide-react";
import { useAdminAuth, type SessionUser } from "@/context/AdminAuthContext";
import {
  PERMISSION_DETAILS,
  PERMISSIONS,
  ROLES,
  type Permission,
} from "@/lib/iam";
import AddAdminUserModal from "./AddAdminUserModal";
import EditAdminUserModal, {
  type EditableAdminUser,
} from "./EditAdminUserModal";

interface AdminUserRow
  extends Omit<SessionUser, "permissions" | "extraPermissions"> {
  extraPermissions?: string[];
  permissions: string[];
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

const FILTER_ROLES = ["all", ...ROLES] as const;
const VALID_PERM_SET = new Set<string>(PERMISSIONS);

export default function AdminUsersManager() {
  const { user: currentUser, can, loading: authLoading } = useAdminAuth();

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Search & filter state
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "disabled"
  >("all");

  // Modals state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<EditableAdminUser | null>(null);

  const canReadUsers = can("users:read");
  const canManageUsers = can("users:manage");
  const canManageRoles =
    currentUser?.role === "superadmin" || can("roles:manage");

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Could not load users");
        return;
      }
      setUsers(data.users ?? []);
    } catch {
      setError("Network error while loading users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && canReadUsers) {
      loadUsers();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [authLoading, canReadUsers, loadUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter === "active" && !u.isActive) return false;
      if (statusFilter === "disabled" && u.isActive) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter, statusFilter]);

  const activeCount = useMemo(
    () => users.filter((u) => u.isActive).length,
    [users],
  );

  if (authLoading || loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-600 shadow-2xs">
        Loading team directory...
      </div>
    );
  }

  if (!canReadUsers) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-700 shadow-2xs">
        You do not have permission (
        <code className="font-mono">users:read</code>) to view team accounts.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Row + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs font-medium text-stone-500">Total Accounts</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-stone-900">
              {users.length}
            </p>
          </div>
          <div className="h-9 w-px bg-stone-200/80" />
          <div>
            <p className="text-xs font-medium text-stone-500">Active</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-emerald-700">
              {activeCount}
            </p>
          </div>
          <div className="h-9 w-px bg-stone-200/80" />
          <div>
            <p className="text-xs font-medium text-stone-500">Showing</p>
            <p className="mt-0.5 text-2xl font-semibold tracking-tight text-stone-900">
              {filteredUsers.length}
            </p>
          </div>
        </div>

        {canManageUsers && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1C3516] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#244620]"
          >
            <Plus className="size-4" />
            Add User
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 size-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name, email, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-stone-50/80 py-2 pl-9 pr-3 text-sm text-stone-800 transition-colors focus:border-[#1C3516] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1C3516]/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="size-4 text-stone-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter by role"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 focus:border-[#1C3516] focus:outline-none"
          >
            {FILTER_ROLES.map((r) => (
              <option key={r} value={r}>
                {r === "all" ? "All roles" : r}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | "active" | "disabled")
            }
            aria-label="Filter by status"
            className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:border-stone-300 focus:border-[#1C3516] focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="active">Active only</option>
            <option value="disabled">Disabled only</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200/80 bg-stone-50/80 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              <th className="px-4 py-3.5">User</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Permissions</th>
              <th className="px-4 py-3.5">Status</th>
              {canManageUsers && (
                <th className="px-4 py-3.5 text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan={canManageUsers ? 5 : 4}
                  className="px-4 py-12 text-center text-sm text-stone-500"
                >
                  No matching admin accounts found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const isSelf = currentUser?.id === u.id;
                const validPerms = (u.permissions ?? []).filter(
                  (p): p is Permission => VALID_PERM_SET.has(p),
                );
                const previewPerms = validPerms.slice(0, 3);
                const extraCount = validPerms.length - previewPerms.length;

                return (
                  <tr
                    key={u.id}
                    className="transition-colors hover:bg-stone-50/70"
                  >
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium text-stone-900">
                        {u.name}
                        {isSelf && (
                          <span className="ml-2 rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-medium text-stone-600">
                            You
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">{u.email}</p>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span className="inline-block rounded-lg border border-stone-200/80 bg-stone-100/80 px-2.5 py-1 font-mono text-xs font-medium text-stone-700">
                        {u.role}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      {validPerms.length === 0 ? (
                        <span className="text-xs text-stone-400">None</span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {previewPerms.map((perm) => {
                            const meta = PERMISSION_DETAILS[perm];
                            return (
                              <span
                                key={perm}
                                title={`${meta.label} (${perm}): ${meta.description}`}
                                className="rounded-md border border-stone-200/80 bg-stone-50 px-2 py-0.5 text-xs font-medium text-stone-700"
                              >
                                {meta.label}
                              </span>
                            );
                          })}
                          {extraCount > 0 && (
                            <span
                              title={validPerms
                                .slice(3)
                                .map(
                                  (p) =>
                                    `${PERMISSION_DETAILS[p].label}: ${PERMISSION_DETAILS[p].description}`,
                                )
                                .join("\n")}
                              className="rounded-md bg-[#1C3516]/10 px-2 py-0.5 text-xs font-semibold text-[#1C3516]"
                            >
                              +{extraCount} more
                            </span>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15"
                            : "bg-stone-100 text-stone-600 ring-1 ring-stone-500/15"
                        }`}
                      >
                        <span
                          className={`size-1.5 rounded-full ${
                            u.isActive ? "bg-emerald-600" : "bg-stone-400"
                          }`}
                        />
                        {u.isActive ? "Active" : "Disabled"}
                      </span>
                    </td>

                    {canManageUsers && (
                      <td className="px-4 py-3.5 text-right align-top">
                        <button
                          type="button"
                          onClick={() => {
                            setNotice(null);
                            setError(null);
                            setEditingUser({
                              id: u.id,
                              name: u.name,
                              email: u.email,
                              role: u.role,
                              extraPermissions: u.extraPermissions,
                              isActive: u.isActive,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-2xs transition-colors hover:border-stone-300 hover:bg-stone-50"
                        >
                          <UserCog className="size-3.5 text-stone-500" />
                          Edit Access
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add User Modal */}
      <AddAdminUserModal
        open={addModalOpen}
        canGrantWildcard={canManageRoles}
        onClose={() => setAddModalOpen(false)}
        onCreated={(createdEmail) => {
          setNotice(`Created account for ${createdEmail}`);
          loadUsers();
        }}
      />

      {/* Edit User Modal */}
      <EditAdminUserModal
        user={editingUser}
        isSelf={Boolean(editingUser && currentUser?.id === editingUser.id)}
        canManageRoles={canManageRoles}
        onClose={() => setEditingUser(null)}
        onSaved={(updatedEmail) => {
          setNotice(`Updated permissions for ${updatedEmail}`);
          loadUsers();
        }}
      />
    </div>
  );
}