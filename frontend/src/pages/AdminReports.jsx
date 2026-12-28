import { useEffect, useState } from "react";
import { useAdminStore } from "../store/useAdminStore";
import ReportAnalysisPanel from "../components/admin/ReportAnalysisPanel";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  Filter,
  Flag,
  Loader2,
  MessageSquare,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";

const AdminReports = () => {
  const {
    reports,
    reportAnalyses,
    analysisLoading,
    analysisErrors,
    getReports,
    analyzeReport,
    updateReportStatus,
    banUserFromReport,
    deleteReportedMessage,
    deleteReport,
    loading,
  } = useAdminStore();

  const [filter, setFilter] = useState("");
  const [expandedPanels, setExpandedPanels] = useState({});
  const [scrollTarget, setScrollTarget] = useState(null);

  useEffect(() => {
    getReports(filter);
  }, [filter, getReports]);

  useEffect(() => {
    if (!scrollTarget) return;

    const panel = document.getElementById(`analysis-${scrollTarget.reportId}`);
    if (!panel) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    panel.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [scrollTarget]);

  const handleAnalyze = (reportId) => {
    if (analysisLoading[reportId]) return;

    setExpandedPanels((prev) => ({ ...prev, [reportId]: true }));
    analyzeReport(reportId);
    setScrollTarget((prev) => ({ reportId, seq: (prev?.seq || 0) + 1 }));
  };

  const handleClosePanel = (reportId) => {
    setExpandedPanels((prev) => {
      if (!(reportId in prev)) return prev;
      const next = { ...prev };
      delete next[reportId];
      return next;
    });
  };

  const visibleAnalysisReports = reports.filter((report) => {
    const id = report._id;
    return (
      Boolean(expandedPanels[id]) &&
      (Boolean(analysisLoading[id]) ||
        Boolean(reportAnalyses[id]) ||
        Boolean(analysisErrors[id]))
    );
  });

  const getStatusBadge = (status) => {
    const styles = {
      pending:
        "border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400",
      reviewed:
        "border-zinc-300 bg-zinc-100 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
      resolved:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400",
      rejected:
        "border-red-200/80 bg-red-50/70 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400",
    };

    return (
      <span
        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${
          styles[status] ||
          "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
        }`}
      >
        {status || "unknown"}
      </span>
    );
  };

  if (loading && reports.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-zinc-400 dark:text-zinc-500">
        <Loader2 className="h-5 w-5 animate-spin stroke-[1.75]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header & Status Filter */}
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200/80 pb-5 sm:flex-row sm:items-center dark:border-zinc-800/80">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            <Flag className="h-4 w-4 stroke-[1.75]" />
          </span>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              Reports
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Moderation queue and user safety actions.
            </p>
          </div>
        </div>

        <div className="relative flex items-center">
          <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 stroke-[1.75] text-zinc-400 dark:text-zinc-500" />
          <select
            aria-label="Filter reports by status"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="h-9 cursor-pointer rounded-md border border-zinc-200 bg-white pl-8 pr-7 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-[#141313] dark:text-zinc-200 dark:hover:border-zinc-700 dark:focus:border-zinc-600"
          >
            <option value="">All reports</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Reviewed</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Reports Table Card */}
      <div className="overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#141313]">
        <div className="overflow-x-auto">
          <table className="block w-full text-left lg:table lg:border-collapse">
            <thead className="hidden lg:table-header-group">
              <tr className="border-b border-zinc-200/80 bg-zinc-50/70 text-[11px] font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:text-zinc-400">
                <th className="px-3 py-3 xl:px-4">Entities</th>
                <th className="px-3 py-3 xl:px-4">Reason & content</th>
                <th className="px-3 py-3 xl:px-4">Status</th>
                <th className="px-3 py-3 text-right xl:px-4">Actions</th>
              </tr>
            </thead>

            <tbody className="block divide-y divide-zinc-100 text-xs lg:table-row-group dark:divide-zinc-800/70">
              {reports.length === 0 ? (
                <tr className="block lg:table-row">
                  <td colSpan={4} className="block px-4 py-14 text-center lg:table-cell">
                    <div className="mx-auto flex max-w-xs flex-col items-center justify-center text-center">
                      <span className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        <CheckCircle2 className="h-4 w-4 stroke-[1.75]" />
                      </span>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        All clear
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        No reports match the selected status filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                reports.map((report) => {
                  const reporterName = report.reporter?.fullName || "Unknown";
                  const targetName =
                    report.reportedUser?.fullName || "Chat message";
                  const targetEmail =
                    report.reportedUser?.email || "Content report";

                  return (
                    <tr
                      key={report._id}
                      className="block space-y-3 p-4 transition-colors hover:bg-zinc-50/80 lg:table-row lg:space-y-0 lg:p-0 dark:hover:bg-zinc-900/40"
                    >
                      {/* Reporter -> Target */}
                      <td className="block min-w-0 p-0 lg:table-cell lg:px-3 lg:py-3.5 lg:align-top xl:px-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {/* Reporter */}
                          <div className="min-w-0 max-w-full">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                              Reporter
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                                {reporterName.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="break-words font-medium text-zinc-900 lg:truncate dark:text-zinc-100">
                                  {reporterName}
                                </p>
                                {report.reporter?.email && (
                                  <p className="break-all font-mono text-[10px] text-zinc-500 lg:break-normal lg:truncate dark:text-zinc-400">
                                    {report.reporter.email}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          <ArrowRight className="h-3.5 w-3.5 shrink-0 stroke-[1.75] text-zinc-400 dark:text-zinc-600" />

                          {/* Target */}
                          <div className="min-w-0 max-w-full">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                              Target
                            </span>
                            <div className="mt-1 flex items-center gap-2">
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-[11px] font-semibold text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                                {targetName.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="break-words font-medium text-zinc-900 lg:truncate dark:text-zinc-100">
                                  {targetName}
                                </p>
                                <p className="break-all font-mono text-[10px] text-zinc-500 lg:break-normal lg:truncate dark:text-zinc-400">
                                  {targetEmail}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Reason & Message Snippet */}
                      <td className="block min-w-0 max-w-full p-0 lg:table-cell lg:max-w-md lg:px-3 lg:py-3.5 lg:align-top xl:px-4">
                        <div className="space-y-2">
                          <div className="flex items-start gap-1.5">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[1.75] text-zinc-500 dark:text-zinc-400" />
                            <p className="min-w-0 break-words leading-relaxed text-zinc-800 dark:text-zinc-200">
                              {report.reason}
                            </p>
                          </div>

                          {report.reportedMessage?.text && (
                            <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/80 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/50">
                              <div className="mb-1 flex items-center gap-1 text-[10px] font-medium text-zinc-400 dark:text-zinc-500">
                                <MessageSquare className="h-3 w-3 stroke-[1.75]" />
                                <span>Reported message</span>
                              </div>
                              <p className="break-words text-[11px] italic text-zinc-600 lg:truncate dark:text-zinc-400">
                                "{report.reportedMessage.text}"
                              </p>
                            </div>
                          )}

                          <p className="break-all font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                            ID: {report._id}
                          </p>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="block p-0 lg:table-cell lg:px-3 lg:py-3.5 lg:align-top xl:px-4">
                        {getStatusBadge(report.status)}
                      </td>

                      {/* Actions */}
                      <td className="block border-t border-zinc-100 p-0 pt-2.5 lg:table-cell lg:border-t-0 lg:px-3 lg:py-3.5 lg:pt-3.5 lg:text-right lg:align-top xl:px-4 dark:border-zinc-800/70">
                        <div className="flex flex-wrap items-center justify-start gap-1.5 lg:justify-end">
                          <button
                            type="button"
                            disabled={Boolean(analysisLoading[report._id])}
                            title={
                              analysisLoading[report._id]
                                ? "Analyzing report..."
                                : "Analyze report with AI"
                            }
                            aria-label={
                              analysisLoading[report._id]
                                ? "Analyzing report..."
                                : "Analyze report with AI"
                            }
                            aria-busy={Boolean(analysisLoading[report._id])}
                            aria-expanded={Boolean(
                              expandedPanels[report._id] &&
                                (analysisLoading[report._id] ||
                                  reportAnalyses[report._id] ||
                                  analysisErrors[report._id])
                            )}
                            aria-controls={`analysis-${report._id}`}
                            onClick={() => handleAnalyze(report._id)}
                            className="inline-flex h-7 w-auto shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md border border-zinc-200/90 bg-white px-2 text-[11px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-60 lg:w-7 lg:px-0 xl:w-auto xl:px-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            {analysisLoading[report._id] ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin stroke-[1.75]" />
                                <span className="lg:hidden xl:inline">
                                  Analyzing...
                                </span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="h-3 w-3 stroke-[1.75]" />
                                <span className="lg:hidden xl:inline">
                                  Analyze
                                </span>
                              </>
                            )}
                          </button>

                          {report.status === "pending" ? (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-200/80 bg-zinc-50/70 p-1 dark:border-zinc-800 dark:bg-zinc-900/50">
                              <button
                                type="button"
                                title="Mark as reviewed"
                                aria-label="Mark as reviewed"
                                onClick={() =>
                                  updateReportStatus(report._id, "reviewed")
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-white hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                              >
                                <Eye className="h-3.5 w-3.5 stroke-[1.75]" />
                              </button>

                              {report.reportedMessage && (
                                <button
                                  type="button"
                                  title="Delete reported message"
                                  aria-label="Delete reported message"
                                  onClick={() =>
                                    deleteReportedMessage(report._id)
                                  }
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-amber-50 hover:text-amber-700 dark:text-zinc-400 dark:hover:bg-amber-950/30 dark:hover:text-amber-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5 stroke-[1.75]" />
                                </button>
                              )}

                              {report.reportedUser && (
                                <button
                                  type="button"
                                  title="Ban reported user"
                                  aria-label="Ban reported user"
                                  onClick={() => banUserFromReport(report._id)}
                                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                                >
                                  <ShieldAlert className="h-3.5 w-3.5 stroke-[1.75]" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200/80 bg-zinc-50/70 px-2 py-1 text-[10px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
                              <CheckCircle2 className="h-3 w-3 stroke-[1.75] text-emerald-600 dark:text-emerald-400" />
                              Logged
                            </span>
                          )}

                          <button
                            type="button"
                            title="Delete report"
                            aria-label="Delete report"
                            onClick={() => deleteReport(report._id)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5 stroke-[1.75]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Moderation Analysis Panels (outside table scroll for narrow screens) */}
      {visibleAnalysisReports.length > 0 && (
        <div className="min-w-0 space-y-4">
          {visibleAnalysisReports.map((report) => (
            <ReportAnalysisPanel
              key={report._id}
              reportId={report._id}
              reportReason={report.reason}
              analysis={reportAnalyses[report._id]}
              isLoading={Boolean(analysisLoading[report._id])}
              error={analysisErrors[report._id]}
              onClose={() => handleClosePanel(report._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReports;