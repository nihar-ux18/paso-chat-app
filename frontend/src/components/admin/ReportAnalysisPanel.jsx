import {
  AlertTriangle,
  History,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

const RECOMMENDATION_LABELS = {
  dismiss: "Dismiss",
  review: "Review",
  delete_message: "Delete message",
  ban_user: "Ban user",
};

const RECOMMENDATION_STYLES = {
  dismiss:
    "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-400",
  review:
    "border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400",
  delete_message:
    "border-orange-200/80 bg-orange-50/70 text-orange-700 dark:border-orange-900/50 dark:bg-orange-950/30 dark:text-orange-400",
  ban_user:
    "border-red-200/80 bg-red-50/70 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400",
};

const SEVERITY_STYLES = {
  low: "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  medium:
    "border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-400",
  high: "border-red-200/80 bg-red-50/70 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400",
};

const MESSAGE_STATUS_LABELS = {
  present_text: "Text message",
  present_no_text: "No text content",
  present_with_unseen_media: "Text with unseen media",
  deleted: "Message deleted",
  none: "No message attached",
  sender_mismatch: "Sender mismatch",
};

const GUARDRAIL_LABELS = {
  ml_unavailable: "ML scores unavailable",
  history_unavailable: "Report history unavailable",
  unseen_content: "Contains unseen content (media or no text)",
  deleted_message: "Reported message deleted",
  no_reported_message: "No message attached",
  no_existing_message: "Cannot recommend deleting a missing message",
  sender_mismatch: "Message sender does not match reported user",
  truncated_content: "Message text was truncated",
};

const ACTION_LABELS = {
  none: "None",
  message_deleted: "Message deleted",
  user_banned: "User banned",
};

const formatScore = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return `${(value * 100).toFixed(1)}%`;
};

const formatConfidence = (value) => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return `${Math.round(value * 100)}%`;
};

const formatSeverity = (value) => {
  if (value === "low" || value === "medium" || value === "high") {
    return value;
  }

  return "Unavailable";
};

const formatDate = (value) => {
  if (!value) return "Unknown date";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Unknown date";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ReportAnalysisPanel = ({
  reportId,
  reportReason,
  analysis,
  isLoading,
  error,
  onClose,
}) => {
  const recommendation = analysis?.recommendation;
  const mlAnalysis = analysis?.mlAnalysis;
  const reportHistory = analysis?.reportHistory;
  const guardrails = Array.isArray(analysis?.guardrailsApplied)
    ? analysis.guardrailsApplied
    : [];
  const reasons = Array.isArray(recommendation?.reasons)
    ? recommendation.reasons
    : [];

  const recKey = recommendation?.recommendation;
  const severityLabel = formatSeverity(recommendation?.severity);
  const severityUnavailable = severityLabel === "Unavailable";

  return (
    <section
      id={`analysis-${reportId}`}
      aria-label={`AI analysis for report ${reportId}`}
      className="min-w-0 max-w-full scroll-mt-4 overflow-hidden rounded-xl border border-zinc-200/90 bg-white dark:border-zinc-800/90 dark:bg-[#141313]"
    >
      {/* Panel Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200/80 bg-zinc-50/70 px-4 py-3 dark:border-zinc-800/80 dark:bg-zinc-900/40">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
              <Sparkles className="h-3 w-3 shrink-0 stroke-[1.75]" />
              AI suggestion
            </span>
            <span className="font-mono text-[10px] break-all text-zinc-500 dark:text-zinc-400">
              Report ID: {reportId}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
            Advisory only — no action has been taken automatically.
          </p>
          {reportReason && (
            <p className="break-words text-xs text-zinc-700 dark:text-zinc-300">
              {reportReason}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={`Close analysis for report ${reportId}`}
          className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
        >
          <X className="h-3.5 w-3.5 stroke-[1.75]" />
        </button>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4">
        {isLoading && (
          <div className="flex items-center gap-2 py-4 text-xs text-zinc-500 dark:text-zinc-400">
            <Loader2 className="h-4 w-4 animate-spin stroke-[1.75]" />
            <span>Analyzing report...</span>
          </div>
        )}

        {!isLoading && error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200/80 bg-red-50/70 px-3 py-2.5 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
            <div className="min-w-0 break-words">
              <p className="font-medium">
                {error.status ? `Error ${error.status}` : "Analysis failed"}
              </p>
              <p className="mt-0.5">{error.message}</p>
            </div>
          </div>
        )}

        {!isLoading && !error && analysis && (
          <div className="space-y-4">
            {/* Summary Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Suggested action
                </p>
                <div className="mt-1.5">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                      RECOMMENDATION_STYLES[recKey] ||
                      "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400"
                    }`}
                  >
                    {RECOMMENDATION_LABELS[recKey] || "Unavailable"}
                  </span>
                </div>
              </div>

              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Severity
                </p>
                <div className="mt-1.5">
                  {severityUnavailable ? (
                    <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Unavailable
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${SEVERITY_STYLES[severityLabel]}`}
                    >
                      {severityLabel}
                    </span>
                  )}
                </div>
              </div>

              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Confidence (model&apos;s own estimate)
                </p>
                <p className="mt-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatConfidence(recommendation?.confidence)}
                </p>
              </div>

              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
                <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Message status
                </p>
                <p className="mt-1.5 break-words text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {MESSAGE_STATUS_LABELS[analysis.messageStatus] ||
                    "Unavailable"}
                </p>
              </div>
            </div>

            {/* Guardrails */}
            {guardrails.length > 0 && (
              <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
                  <span>Guardrails applied — forced to Review</span>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-800/90 dark:text-amber-200/90">
                  {guardrails.map((key) => (
                    <li key={key} className="break-words">
                      {GUARDRAIL_LABELS[key] || key}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reasons (plain text only) */}
            <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/20">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Reasons
              </h3>
              {reasons.length > 0 ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
                  {reasons.map((reason, index) => (
                    <li key={index} className="break-words">
                      {reason}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Unavailable
                </p>
              )}
            </div>

            {/* ML Scores & Report History */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* ML Scores */}
              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/20">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  ML scores
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-3">
                  <div className="min-w-0 rounded-md border border-zinc-100 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/50">
                    <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      Toxic score
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {mlAnalysis?.available
                        ? formatScore(mlAnalysis.toxicScore)
                        : "Unavailable"}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-md border border-zinc-100 bg-zinc-50/70 px-3 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/50">
                    <p className="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                      Spam score
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {mlAnalysis?.available
                        ? formatScore(mlAnalysis.spamScore)
                        : "Unavailable"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Report History */}
              <div className="min-w-0 rounded-lg border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/20">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <History className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
                    Past report history
                  </h3>
                  {reportHistory?.available &&
                    typeof reportHistory.totalReports === "number" && (
                      <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                        Total: {reportHistory.totalReports}
                      </span>
                    )}
                </div>

                {!reportHistory?.available ? (
                  <p className="mt-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    Unavailable
                  </p>
                ) : (
                  <div className="mt-2.5 space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div className="min-w-0 rounded-md border border-zinc-100 bg-zinc-50/70 px-2.5 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/50">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                          By status
                        </p>
                        <dl className="mt-1 space-y-0.5 text-[11px] text-zinc-700 dark:text-zinc-300">
                          <div className="flex justify-between gap-2">
                            <dt>Pending</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByStatus?.pending ??
                                "Unavailable"}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Reviewed</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByStatus?.reviewed ??
                                "Unavailable"}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Resolved</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByStatus?.resolved ??
                                "Unavailable"}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Rejected</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByStatus?.rejected ??
                                "Unavailable"}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="min-w-0 rounded-md border border-zinc-100 bg-zinc-50/70 px-2.5 py-2 dark:border-zinc-800/80 dark:bg-zinc-900/50">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                          By action
                        </p>
                        <dl className="mt-1 space-y-0.5 text-[11px] text-zinc-700 dark:text-zinc-300">
                          <div className="flex justify-between gap-2">
                            <dt>None</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByAction?.none ??
                                "Unavailable"}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>Message deleted</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByAction?.message_deleted ??
                                "Unavailable"}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-2">
                            <dt>User banned</dt>
                            <dd className="font-medium">
                              {reportHistory.countsByAction?.user_banned ??
                                "Unavailable"}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    {Array.isArray(reportHistory.recentReports) &&
                    reportHistory.recentReports.length > 0 ? (
                      <div className="space-y-1.5">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                          Recent past reports
                        </p>
                        <ul className="space-y-1.5">
                          {reportHistory.recentReports.map((item, index) => (
                            <li
                              key={index}
                              className="min-w-0 rounded-md border border-zinc-100 bg-zinc-50/60 px-2.5 py-2 text-[11px] dark:border-zinc-800/80 dark:bg-zinc-900/40"
                            >
                              <p className="break-words text-zinc-800 dark:text-zinc-200">
                                {item.reason}
                              </p>
                              <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                                <span className="capitalize">
                                  Status: {item.status}
                                </span>
                                <span>
                                  Action:{" "}
                                  {ACTION_LABELS[item.actionTaken] ||
                                    item.actionTaken}
                                </span>
                                <span>{formatDate(item.date)}</span>
                              </p>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        No past reports found (does not prove the user is
                        clean).
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ReportAnalysisPanel;

