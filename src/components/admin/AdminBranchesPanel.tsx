"use client";

import { useCallback, useEffect, useState } from "react";
import { Edit2, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";
import type { Branch } from "@/lib/types";

interface AdminBranchesPanelProps {
  token: string;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminBranchesPanel({ token }: AdminBranchesPanelProps) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", location: "" });
  const [error, setError] = useState("");

  const loadBranches = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.getBranches(token);
      setBranches(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load branches");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  const resetForm = () => {
    setForm({ name: "", slug: "", location: "" });
    setEditingBranch(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        slug: form.slug || slugify(form.name),
        location: form.location || undefined,
      };
      if (editingBranch) {
        await api.updateBranch(token, editingBranch.id, payload);
      } else {
        await api.createBranch(token, payload);
      }
      resetForm();
      await loadBranches();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save branch");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setForm({
      name: branch.name,
      slug: branch.slug,
      location: branch.location || "",
    });
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold">Branches</h2>
          <p className="text-sm text-slate-500">Manage campus or department branches for your institution.</p>
        </div>
        <Button
          onClick={() => {
            setEditingBranch(null);
            setForm({ name: "", slug: "", location: "" });
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Branch
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-4">
          <h3 className="font-medium mb-4">{editingBranch ? "Edit Branch" : "New Branch"}</h3>
          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            <Input
              label="Name"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: editingBranch ? form.slug : slugify(e.target.value),
                })
              }
              required
            />
            <Input
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
              required
            />
            <Input
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <div className="flex gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingBranch ? "Save Changes" : "Create Branch"}
              </Button>
              <Button type="button" variant="ghost" onClick={resetForm}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <Card className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading branches...</p>
        ) : branches.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No branches yet.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {branches.map((branch) => (
              <div key={branch.id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium">{branch.name}</p>
                  <p className="text-sm text-slate-500">{branch.slug}</p>
                  {branch.location && <p className="text-xs text-slate-400">{branch.location}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => startEdit(branch)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
