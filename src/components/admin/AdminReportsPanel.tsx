"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, EyeOff, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { api } from "@/lib/api";
import type { Report } from "@/lib/types";

interface AdminReportsPanelProps {
  token: string;
}

const STATUS_OPTIONS = ["pending", "reviewed", "resolved", "dismissed"] as const;

function isPostReport(report: Report) {
  return report.reportable_type === "Post" && report.reportable?.type === "Post";
}

export function AdminReportsPanel({ token }: AdminReportsPanelProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [moderatingPostId, setModeratingPostId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: Record<string, string> = {};
      if (statusFilter !== "all") params.status = statusFilter;
      const { data } = await api.getAdminReports(token, params);
      setReports(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const updateStatus = async (reportId: number, status: string) => {
    setUpdatingId(reportId);
    setError("");
    try {
      await api.updateAdminReport(token, reportId, status);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update report");
    } finally {
      setUpdatingId(null);
    }
  };

  const moderatePost = async (report: Report, actionType: "unpublish" | "delete") => {
    if (!report.reportable) return;

    const label = actionType === "delete" ? "delete this post permanently" : "hide this post from the feed";
    if (!window.confirm(`Are you sure you want to ${label}? Related reports will be marked resolved.`)) {
      return;
    }

    setModeratingPostId(report.reportable.id);
    setError("");
    try {
      await api.moderateAdminPost(token, report.reportable.id, actionType);
      await loadReports();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to moderate post");
    } finally {
      setModeratingPostId(null);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold">Content Reports</h2>
          <p className="text-sm text-slate-500">
            Review flagged posts. Mark resolved keeps the post live — use unpublish or delete to take content action.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <Card className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-center text-slate-500">Loading reports...</p>
        ) : reports.length === 0 ? (
          <p className="p-8 text-center text-slate-500">No reports found.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {reports.map((report) => {
              const postReport = isPostReport(report);
              const canModerate = postReport && ["pending", "reviewed"].includes(report.status);

              return (
                <div key={report.id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 capitalize">
                          {report.status}
                        </span>
                        {postReport && report.reportable && (
                          <span className="text-xs text-slate-500">
                            Post by {report.reportable.author_name}
                            {!report.reportable.published && " · Hidden"}
                          </span>
                        )}
                      </div>

                      {postReport && report.reportable && (
                        <div className="mb-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3">
                          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                            {report.reportable.content}
                          </p>
                          <Link
                            href={`/dashboard?post=${report.reportable.id}`}
                            className="inline-block mt-2 text-xs text-brand-primary hover:underline"
                          >
                            View post
                          </Link>
                        </div>
                      )}

                      <p className="text-sm mb-2">
                        <span className="font-medium">Report reason:</span> {report.reason}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Avatar name={report.reporter.full_name} src={report.reporter.profile_photo_url} size="sm" />
                        <span>
                          Reported by {report.reporter.full_name} ·{" "}
                          {new Date(report.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {report.status === "pending" && (
                    <div className="mt-4 ml-13 space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {(["reviewed", "resolved", "dismissed"] as const).map((status) => (
                          <Button
                            key={status}
                            size="sm"
                            variant={status === "dismissed" ? "ghost" : "outline"}
                            disabled={updatingId === report.id}
                            onClick={() => updateStatus(report.id, status)}
                          >
                            Mark {status}
                          </Button>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500">
                        Mark resolved closes the report but keeps the post visible. Use unpublish or delete below to
                        remove content from the feed.
                      </p>
                    </div>
                  )}

                  {canModerate && report.reportable && (
                    <div className="flex flex-wrap gap-2 mt-4 ml-13 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={moderatingPostId === report.reportable.id}
                        onClick={() => moderatePost(report, "unpublish")}
                      >
                        <EyeOff className="w-4 h-4 mr-2" />
                        Unpublish post
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        disabled={moderatingPostId === report.reportable.id}
                        onClick={() => moderatePost(report, "delete")}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete post
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
