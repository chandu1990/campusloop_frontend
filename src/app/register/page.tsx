"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Branch } from "@/lib/types";

const selectClassName =
  "w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900";

export default function RegisterPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    password_confirmation: "",
    first_name: "",
    last_name: "",
    role: "student",
    branch_id: "",
    batch_year: "",
  });
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { branding } = useTheme();
  const router = useRouter();

  useEffect(() => {
    api
      .getBranches()
      .then(({ data }) => {
        setBranches(data);
        if (data.length === 1) {
          setForm((prev) => ({ ...prev, branch_id: String(data[0].id) }));
        }
      })
      .catch(() => setError("Could not load campus branches. Make sure the backend is running."))
      .finally(() => setBranchesLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { email } = await register({
        ...form,
        branch_id: parseInt(form.branch_id, 10),
        batch_year: form.batch_year ? parseInt(form.batch_year) : undefined,
      });
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      <Card className="w-full max-w-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">Join {branding.app_name}</h1>
          <p className="text-slate-500 mt-1">Create your professional profile</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} required />
            <Input label="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} required />
          </div>
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
          <Input label="Confirm Password" type="password" value={form.password_confirmation} onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })} required />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="student">Student</option>
              <option value="alumni">Alumni</option>
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Choose <strong>Student</strong> if you are currently enrolled. Choose <strong>Alumni</strong> if you
              graduated or left this school (including if you teach elsewhere now). Faculty and staff are added by
              your school admin.
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Campus Branch</label>
            <select
              value={form.branch_id}
              onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
              className={selectClassName}
              required
              disabled={branchesLoading || branches.length === 0}
            >
              <option value="">
                {branchesLoading ? "Loading campuses..." : "Select your campus"}
              </option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                  {branch.location ? ` · ${branch.location}` : ""}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">Branches are specific to {branding.app_name}.</p>
          </div>
          <Input
            label={form.role === "alumni" ? "Graduation year (class of)" : "Expected graduation year (optional)"}
            type="number"
            value={form.batch_year}
            onChange={(e) => setForm({ ...form, batch_year: e.target.value })}
          />
          <p className="text-xs text-slate-500">After signup, we&apos;ll email you a verification link before you can sign in.</p>
          {error && <p className="text-sm text-red-500 text-center">{error}</p>}
          <Button type="submit" className="w-full" disabled={loading || branchesLoading || branches.length === 0}>
            {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-primary font-medium hover:underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
}
