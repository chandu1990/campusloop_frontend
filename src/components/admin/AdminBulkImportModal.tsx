"use client";

import { useState } from "react";
import { Download, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FileUpload } from "@/components/ui/FileUpload";
import { api } from "@/lib/api";
import { csvRowsToUsers, downloadUserCsvTemplate, parseUserCsv } from "@/lib/adminUserImport";
import type { BulkUserImportResponse } from "@/lib/types";

interface AdminBulkImportModalProps {
  open: boolean;
  token: string;
  currentUserRole: string;
  onClose: () => void;
  onComplete: () => void;
}

export function AdminBulkImportModal({
  open,
  token,
  currentUserRole,
  onClose,
  onComplete,
}: AdminBulkImportModalProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [defaultRole, setDefaultRole] = useState("faculty");
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<BulkUserImportResponse | null>(null);

  if (!open) return null;

  const roleOptions =
    currentUserRole === "admin"
      ? ["student", "alumni", "faculty", "staff", "admin"]
      : ["student", "alumni", "faculty", "staff"];

  const reset = () => {
    setFiles([]);
    setDefaultRole("faculty");
    setError("");
    setResult(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleImport = async () => {
    if (files.length === 0) {
      setError("Upload a CSV file to import users.");
      return;
    }

    setImporting(true);
    setError("");
    setResult(null);

    try {
      const text = await files[0].text();
      const rows = parseUserCsv(text);
      if (rows.length === 0) {
        setError("CSV must include a header row and at least one user row.");
        return;
      }

      const users = csvRowsToUsers(rows);
      const response = await api.bulkCreateAdminUsers(token, {
        users,
        default_role: defaultRole,
      });

      setResult(response);
      if (response.created_count > 0) {
        onComplete();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/50" onClick={handleClose} aria-label="Close" />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800">
        <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <div>
            <h2 className="text-lg font-semibold">Bulk Import Users</h2>
            <p className="text-sm text-slate-500">Upload a CSV to create accounts and send set-password invites.</p>
          </div>
          <button type="button" onClick={handleClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 text-sm text-slate-600 dark:text-slate-300">
            <p className="font-medium mb-2">CSV columns</p>
            <p>
              <code className="text-xs">email, first_name, last_name, role, branch_slug, batch_year, current_company, current_position</code>
            </p>
            <p className="mt-2 text-slate-500">
              Each user receives an invitation email with a link to set their password. Optional password column still
              works if you want to set one manually.
            </p>
          </div>

          <Button type="button" variant="outline" onClick={downloadUserCsvTemplate}>
            <Download className="w-4 h-4 mr-2" />
            Download template
          </Button>

          <FileUpload accept=".csv,text/csv" files={files} onChange={setFiles} label="Upload CSV file" />

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Default role</label>
            <select
              value={defaultRole}
              onChange={(e) => setDefaultRole(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {roleOptions.map((role) => (
                <option key={role} value={role}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          {result && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/50 flex gap-4 text-sm">
                <span className="text-emerald-600 font-medium">{result.created_count} created</span>
                <span className="text-red-500 font-medium">{result.failed_count} failed</span>
              </div>
              {result.results.length > 0 && (
                <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
                  {result.results.map((row) => (
                    <div key={`${row.row}-${row.email}`} className="px-4 py-2 text-sm">
                      <div className="flex items-center justify-between gap-3">
                        <span>
                          Row {row.row}: {row.email || "—"}
                        </span>
                        <span
                          className={
                            row.status === "created"
                              ? "text-emerald-600 capitalize"
                              : "text-red-500 capitalize"
                          }
                        >
                          {row.status}
                        </span>
                      </div>
                      {row.invited && <p className="text-xs text-emerald-600 mt-1">Invitation email sent</p>}
                      {row.errors.length > 0 && (
                        <p className="text-xs text-red-500 mt-1">{row.errors.join(", ")}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Close
            </Button>
            <Button type="button" disabled={importing} onClick={handleImport}>
              <Upload className="w-4 h-4 mr-2" />
              {importing ? "Importing..." : "Import users"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
