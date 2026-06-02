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

const COLOR_PRESETS = [
  {
    name: "Kairos",
    primary: "#1e3a5f",
    secondary: "#F5A142",
    accent: "#A8C960",
    description: "Kairos Global School colors"
  },
  {
    name: "Ocean Blue",
    primary: "#1e3a5f",
    secondary: "#2563eb",
    accent: "#06b6d4",
    description: "Classic professional blue"
  },
  {
    name: "Forest Green",
    primary: "#065f46",
    secondary: "#10b981",
    accent: "#84cc16",
    description: "Natural and calming"
  },
  {
    name: "Royal Purple",
    primary: "#5b21b6",
    secondary: "#a855f7",
    accent: "#ec4899",
    description: "Bold and creative"
  },
  {
    name: "Sunset Orange",
    primary: "#ea580c",
    secondary: "#fb923c",
    accent: "#fbbf24",
    description: "Warm and energetic"
  }
];

export function AdminBrandingPanel({ token }: AdminBrandingPanelProps) {
  const { branding } = useTheme();
  const [form, setForm] = useState({
    app_name: branding.app_name,
    primary_color: branding.primary_color,
    secondary_color: branding.secondary_color,
    accent_color: branding.accent_color || "#A8C960",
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
      accent_color: branding.accent_color || "#A8C960",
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
        accent_color: form.accent_color,
        logo_url: form.logo_url || null,
        homepage_background_url: form.homepage_background_url || null,
        institution_details: form.institution_details || null,
      });
      setMessage("Branding updated. Refresh the page to see theme changes everywhere.");
      document.documentElement.style.setProperty("--brand-primary", form.primary_color);
      document.documentElement.style.setProperty("--brand-secondary", form.secondary_color);
      document.documentElement.style.setProperty("--brand-accent", form.accent_color);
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

      {/* Color Presets */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">Color Presets</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {COLOR_PRESETS.map((preset) => {
            const isSelected = 
              form.primary_color.toLowerCase() === preset.primary.toLowerCase() &&
              form.secondary_color.toLowerCase() === preset.secondary.toLowerCase() &&
              form.accent_color.toLowerCase() === preset.accent.toLowerCase();
            
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => setForm({ 
                  ...form, 
                  primary_color: preset.primary, 
                  secondary_color: preset.secondary,
                  accent_color: preset.accent
                })}
                className={`p-3 rounded-xl border-2 transition-all ${
                  isSelected 
                    ? 'border-brand-primary bg-white shadow-lg ring-2 ring-brand-primary/30' 
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 bg-white'
                }`}
                title={preset.description}
              >
                <div className="flex gap-1 mb-2 relative">
                  <div
                    className="w-6 h-6 rounded-lg shadow-sm"
                    style={{ backgroundColor: preset.primary }}
                  />
                  <div
                    className="w-6 h-6 rounded-lg shadow-sm"
                    style={{ backgroundColor: preset.secondary }}
                  />
                  <div
                    className="w-6 h-6 rounded-lg shadow-sm"
                    style={{ backgroundColor: preset.accent }}
                  />
                  {isSelected && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-brand-primary rounded-full flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
                <p className={`text-xs font-medium ${isSelected ? 'text-brand-primary' : 'text-slate-700 dark:text-slate-300'}`}>
                  {preset.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
          <Input
            label="App Name"
            value={form.app_name}
            onChange={(e) => setForm({ ...form, app_name: e.target.value })}
            required
          />
          <div className="grid sm:grid-cols-3 gap-4">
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
            <Input
              label="Accent Color"
              type="color"
              value={form.accent_color}
              onChange={(e) => setForm({ ...form, accent_color: e.target.value })}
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
