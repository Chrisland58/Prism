"use client";

import { useState } from "react";
import type { DiagnosticReport } from "@/lib/types";
import { useDensityStore } from "@/store/density";
import DensityToggle from "@/components/shared/DensityToggle";

interface ErrorCardProps {
  report: DiagnosticReport;
}

function getSeverityStyles(severity: string): string {
  switch (severity.toLowerCase()) {
    case "fatal":
    case "error":
      return "bg-red-950/40 border-red-900/50 text-red-400";
    case "warning":
      return "bg-amber-950/40 border-amber-900/50 text-amber-400";
    case "info":
      return "bg-blue-950/40 border-blue-900/50 text-blue-400";
    default:
      return "bg-slate-950/40 border-slate-900/50 text-slate-400";
  }
}

export default function ErrorCard({ report }: ErrorCardProps) {
  const { density } = useDensityStore();
  const compact = density === "compact";

  // In compact mode the detailed explanation is behind an expander
  const [explanationOpen, setExplanationOpen] = useState(false);

  const cardPadding = compact ? "p-3" : "p-6";
  const sectionGap = compact ? "mb-2" : "mb-6";
  const listSpacing = compact ? "space-y-1" : "space-y-3";
  const gridGap = compact ? "gap-3 mt-3 pt-3" : "gap-6 mt-6 pt-6";

  return (
    <div
      className={`card-interactive bg-slate-900 border border-slate-800 rounded-xl ${cardPadding} shadow-xl max-w-3xl mx-auto my-6 text-slate-100`}
    >
      {/* Header row */}
      <div className={`flex items-start justify-between ${compact ? "mb-2" : "mb-4"}`}>
        <div>
          <span className="text-xs font-bold text-violet-400 uppercase tracking-wider">
            Category: {report.error_category}
          </span>
          <h3
            className={`font-bold text-slate-100 flex items-center gap-2 mt-1 ${compact ? "text-base" : "text-xl"}`}
          >
            {report.error_name}
            <span className="text-sm font-mono text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
              Code {report.error_code}
            </span>
          </h3>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <span
            className={`text-xs px-2.5 py-1 rounded border font-medium ${getSeverityStyles(report.severity)}`}
          >
            {report.severity.toUpperCase()}
          </span>
          <DensityToggle />
        </div>
      </div>

      {/* Summary */}
      <div className={`bg-slate-950 rounded-lg ${compact ? "p-2" : "p-4"} border border-slate-800 ${sectionGap}`}>
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
          Summary
        </h4>
        <p className="text-slate-300 text-sm">{report.summary}</p>
      </div>

      {/* Detailed explanation — collapsed in compact mode */}
      <div className={sectionGap}>
        {compact ? (
          <button
            onClick={() => setExplanationOpen((o) => !o)}
            className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
            aria-expanded={explanationOpen}
          >
            <span aria-hidden="true">{explanationOpen ? "▾" : "▸"}</span>
            {explanationOpen ? "Hide" : "Show"} detailed explanation
          </button>
        ) : (
          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
            Detailed Explanation
          </h4>
        )}
        {(!compact || explanationOpen) && (
          <p className={`text-slate-400 text-sm leading-relaxed whitespace-pre-line ${compact ? "mt-1" : ""}`}>
            {report.detailed_explanation}
          </p>
        )}
      </div>

      {/* Causes + fixes */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 ${gridGap} border-t border-slate-800`}
      >
        <div>
          <h4 className={`text-xs font-bold text-slate-500 uppercase tracking-wider ${compact ? "mb-1" : "mb-3"}`}>
            Common Causes
          </h4>
          {report.root_causes && report.root_causes.length > 0 ? (
            <ul className={listSpacing}>
              {report.root_causes.map((cause, i) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                  <span className="text-red-400 mt-1">•</span>
                  <div>
                    <p>{cause.description}</p>
                    {!compact && (
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                        Likelihood: {cause.likelihood}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 italic">No common causes documented.</p>
          )}
        </div>

        <div>
          <h4 className={`text-xs font-bold text-slate-500 uppercase tracking-wider ${compact ? "mb-1" : "mb-3"}`}>
            Suggested Fixes
          </h4>
          {report.suggested_fixes && report.suggested_fixes.length > 0 ? (
            <ul className={listSpacing}>
              {report.suggested_fixes.map((fix, i) => (
                <li key={i} className="text-sm text-slate-300 flex items-start gap-2">
                  <span className="text-emerald-400 mt-1">✓</span>
                  <div>
                    <p>{fix.description}</p>
                    {!compact && (
                      <div className="flex gap-2 mt-1">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                          Difficulty: {fix.difficulty}
                        </span>
                        {fix.requires_upgrade && (
                          <span className="text-[10px] text-amber-500 uppercase tracking-wider font-mono">
                            Requires Upgrade
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 italic">No suggested fixes documented.</p>
          )}
        </div>
      </div>
    </div>
  );
}
