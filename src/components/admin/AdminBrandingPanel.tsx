"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/contexts/ThemeContext";
import { api } from "@/lib/api";

interface AdminBrandingPanelProps {
  token: string;
}

export function AdminBrandingPanel({ token }: AdminBrandingPanelProps) {
  const { branding } = useTheme();
  const [form, setForm] = useState({
    app_name: branding.app_name,
    primary_color: branding.primary_color,
    secondary_color: branding.secondary_color,
    logo_url: branding.logo_url || "",
    homepage_background_url: branding.homepage_background_url || "",
    institution_details: branding.institution_details || "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setForm({
      app_name: branding.app_name,
      primary_color: branding.primary_color,
      secondary_color: branding.secondary_color,
      logo_url: branding.logo_url || "",
      homepage_background_url: branding.homepage_background_url || "",
      institution_details: branding.institution_details || "",
    });
  }, [branding]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      await api.updateTenant(token, {
        app_name: form.app_name,
        primary_color: form.primary_color,
        secondary_color: form.secondary_color,
        logo_url: form.logo_url || null,
        homepage_background_url: form.homepage_background_url || null,
        institution_details: form.institution_details || null,
      });
      setMessage("Branding updated. Refresh the page to see theme changes everywhere.");
      document.documentElement.style.setProperty("--brand-primary", form.primary_color);
      document.documentElement.style.setProperty("--brand-secondary", form.secondary_color);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update branding");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold">Tenant Branding</h2>
        <p className="text-sm text-slate-500">Customize your institution&apos;s name, colors, and homepage appearance.</p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <Input
            label="App Name"
            value={form.app_name}
            onChange={(e) => setForm({ ...form, app_name: e.target.value })}
            required
          />
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Primary Color"
              type="color"
              value={form.primary_color}
              onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
            />
            <Input
              label="Secondary Color"
              type="color"
              value={form.secondary_color}
              onChange={(e) => setForm({ ...form, secondary_color: e.target.value })}
            />
          </div>
          <Input
            label="Logo URL"
            value={form.logo_url}
            onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
            placeholder="https://..."
          />
          <Input
            label="Homepage Background URL"
            value={form.homepage_background_url}
            onChange={(e) => setForm({ ...form, homepage_background_url: e.target.value })}
            placeholder="https://..."
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Institution Details
            </label>
            <textarea
              value={form.institution_details}
              onChange={(e) => setForm({ ...form, institution_details: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          {message && <p className="text-sm text-emerald-600">{message}</p>}
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Branding"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
