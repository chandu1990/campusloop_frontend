"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus, Search, Upload, UserX } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { AdminUserFormModal, type AdminUserFormValues } from "@/components/admin/AdminUserFormModal";
import { AdminBulkImportModal } from "@/components/admin/AdminBulkImportModal";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

interface AdminUsersPanelProps {
  token: string;
  currentUser: User;
  defaultRole?: string;
  title?: string;
}

function buildPayload(values: AdminUserFormValues) {
  const payload: Record<string, unknown> = {
    email: values.email,
    first_name: values.first_name,
    last_name: values.last_name,
    role: values.role,
    bio: values.bio || undefined,
    current_company: values.current_company || undefined,
    current_position: values.current_position || undefined,
    active: values.active,
  };

  if (values.password) {
    payload.password = values.password;
    payload.password_confirmation = values.password_confirmation;
  }
  if (values.branch_id) payload.branch_id = parseInt(values.branch_id, 10);
  if (values.batch_year) payload.batch_year = parseInt(values.batch_year, 10);
  payload.alumni_of_institution = values.alumni_of_institution;

  return payload;
}

export function AdminUsersPanel({
  token,
  currentUser,
  defaultRole = "faculty",
  title = "Faculty & Staff",
}: AdminUsersPanelProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState({ current_page: 1, total_pages: 1, total_count: 0, per_page: 20 });
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: Record<string, string> = {
        page: String(page),
        include_inactive: includeInactive ? "true" : "false",
      };
      if (roleFilter !== "all") params.role = roleFilter;
      if (search.trim()) params.q = search.trim();

      const response = await api.getAdminUsers(token, params);
      setUsers(response.data);
      setMeta(response.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [token, page, roleFilter, search, includeInactive]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleCreate = async (values: AdminUserFormValues) => {
    setSaving(true);
    try {
      await api.createAdminUser(token, buildPayload(values));
      setModalOpen(false);
      setPage(1);
      await loadUsers();
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (values: AdminUserFormValues) => {
    if (!editingUser) return;
    setSaving(true);
    try {
      await api.updateAdminUser(token, editingUser.id, buildPayload(values));
      setEditingUser(null);
      await loadUsers();
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (target: User) => {
    if (!confirm(`Deactivate ${target.full_name}? They will no longer be able to sign in.`)) return;
    setError("");
    try {
      await api.deactivateAdminUser(token, target.id);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to deactivate user");
    }
  };

  const roleOptions =
    currentUser.role === "admin"
      ? ["faculty", "staff", "student", "alumni", "admin", "all"]
      : ["faculty", "staff", "student", "alumni", "all"];

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-slate-500">Add, edit, or deactivate accounts for your institution.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setBulkImportOpen(true)}
          >
            <Upload className="w-4 h-4 mr-2" />
            Bulk Import
          </Button>
          <Button
            onClick={() => {
              setEditingUser(null);
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      <Card className="p-4 mb-4">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <Input
              label="Search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Name or email..."
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role</label>
              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full sm:w-40 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {roleOptions.map((role) => (
                  <option key={role} value={role}>
                    {role === "all" ? "All roles" : role.charAt(0).toUpperCase() + role.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-end gap-2 pb-2.5 text-sm text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={includeInactive}
                onChange={(e) => {
                  setIncludeInactive(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-slate-300"
              />
              Show inactive
            </label>
            <div className="flex items-end pb-1">
              <Button variant="outline" size="sm" onClick={loadUsers}>
                <Search className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <Card className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading users...</p>
        ) : users.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No users found.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {users.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <Avatar name={item.full_name} src={item.profile_photo_url} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium truncate">{item.full_name}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 capitalize">
                      {item.role}
                    </span>
                    {item.active === false && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 truncate">{item.email}</p>
                  {item.branch && <p className="text-xs text-slate-400">{item.branch.name}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingUser(item)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  {item.id !== currentUser.id && item.active !== false && (
                    <Button variant="ghost" size="sm" onClick={() => handleDeactivate(item)}>
                      <UserX className="w-4 h-4 text-red-500" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Pagination
        currentPage={meta.current_page}
        totalPages={meta.total_pages}
        totalCount={meta.total_count}
        perPage={meta.per_page}
        onPageChange={setPage}
      />

      <AdminBulkImportModal
        open={bulkImportOpen}
        token={token}
        currentUserRole={currentUser.role}
        onClose={() => setBulkImportOpen(false)}
        onComplete={() => {
          setPage(1);
          loadUsers();
        }}
      />

      <AdminUserFormModal
        open={modalOpen && !editingUser}
        saving={saving}
        token={token}
        currentUserRole={currentUser.role}
        defaultRole={defaultRole}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />

      <AdminUserFormModal
        open={!!editingUser}
        user={editingUser}
        saving={saving}
        token={token}
        currentUserRole={currentUser.role}
        onClose={() => setEditingUser(null)}
        onSubmit={handleUpdate}
      />
    </div>
  );
}
