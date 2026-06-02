"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";
import type { Branch, User } from "@/lib/types";

export interface AdminUserFormValues {
  email: string;
  password: string;
  password_confirmation: string;
  first_name: string;
  last_name: string;
  role: string;
  branch_id: string;
  batch_year: string;
  alumni_of_institution: boolean;
  bio: string;
  current_company: string;
  current_position: string;
  active: boolean;
}

interface AdminUserFormModalProps {
  open: boolean;
  user?: User | null;
  saving: boolean;
  token: string;
  currentUserRole: string;
  defaultRole?: string;
  onClose: () => void;
  onSubmit: (values: AdminUserFormValues) => Promise<void>;
}

const ALL_ROLES = ["student", "alumni", "faculty", "staff", "admin"] as const;

function emptyForm(defaultRole = "faculty"): AdminUserFormValues {
  return {
    email: "",
    password: "",
    password_confirmation: "",
    first_name: "",
    last_name: "",
    role: defaultRole,
    branch_id: "",
    batch_year: "",
    alumni_of_institution: false,
    bio: "",
    current_company: "",
    current_position: "",
    active: true,
  };
}

function formFromUser(user: User): AdminUserFormValues {
  return {
    email: user.email,
    password: "",
    password_confirmation: "",
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    branch_id: user.branch?.id ? String(user.branch.id) : "",
    batch_year: user.batch_year ? String(user.batch_year) : "",
    alumni_of_institution: Boolean(user.alumni_of_institution),
    bio: user.bio || "",
    current_company: user.current_company || "",
    current_position: user.current_position || "",
    active: user.active !== false,
  };
}

export function AdminUserFormModal({
  open,
  user,
  saving,
  token,
  currentUserRole,
  defaultRole = "faculty",
  onClose,
  onSubmit,
}: AdminUserFormModalProps) {
  const [form, setForm] = useState<AdminUserFormValues>(emptyForm(defaultRole));
  const [branches, setBranches] = useState<Branch[]>([]);
  const [error, setError] = useState("");

  const assignableRoles =
    currentUserRole === "admin" ? ALL_ROLES : ALL_ROLES.filter((role) => role !== "admin");

  useEffect(() => {
    if (!open) return;
    setForm(user ? formFromUser(user) : emptyForm(defaultRole));
    setError("");
  }, [open, user, defaultRole]);

  useEffect(() => {
    if (!open) return;
    api.getBranches(token).then(({ data }) => setBranches(data));
  }, [open, token]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password && form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save user");
    }
  };

  const updateField = <K extends keyof AdminUserFormValues>(field: K, value: AdminUserFormValues[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const selectClassName =
    "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Close" />
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h2 className="text-lg font-semibold">{user ? "Edit User" : "Add User"}</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={form.first_name}
              onChange={(e) => updateField("first_name", e.target.value)}
              required
            />
            <Input
              label="Last Name"
              value={form.last_name}
              onChange={(e) => updateField("last_name", e.target.value)}
              required
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => updateField("email", e.target.value)}
            required
          />
          <Input
            label={user ? "New Password (optional)" : "Password (optional)"}
            type="password"
            value={form.password}
            onChange={(e) => updateField("password", e.target.value)}
          />
          <Input
            label="Confirm Password"
            type="password"
            value={form.password_confirmation}
            onChange={(e) => updateField("password_confirmation", e.target.value)}
            required={!!form.password}
          />
          {!user && (
            <p className="text-xs text-slate-500">
              Leave password blank to email the user a link to set their own password.
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role</label>
            <select
              value={form.role}
              onChange={(e) => updateField("role", e.target.value)}
              className={selectClassName}
            >
              {assignableRoles.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Branch</label>
            <select
              value={form.branch_id}
              onChange={(e) => updateField("branch_id", e.target.value)}
              className={selectClassName}
            >
              <option value="">No branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Batch Year / Class of"
            type="number"
            value={form.batch_year}
            onChange={(e) => updateField("batch_year", e.target.value)}
          />
          {form.role !== "alumni" && (
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.alumni_of_institution}
                onChange={(e) => updateField("alumni_of_institution", e.target.checked)}
                className="mt-1"
              />
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Alumnus of this school (e.g. faculty who studied here). Shows on their profile and network card.
              </span>
            </label>
          )}
          <Input
            label="Current Company"
            value={form.current_company}
            onChange={(e) => updateField("current_company", e.target.value)}
          />
          <Input
            label="Current Position"
            value={form.current_position}
            onChange={(e) => updateField("current_position", e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => updateField("bio", e.target.value)}
              rows={3}
              className={selectClassName}
            />
          </div>
          {user && (
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => updateField("active", e.target.checked)}
                className="rounded border-slate-300"
              />
              Account is active
            </label>
          )}
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : user ? "Save Changes" : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
