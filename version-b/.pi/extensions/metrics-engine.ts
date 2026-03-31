/**
 * Metrics Engine Extension
 *
 * Provides tools for KPI calculation, threshold checking, and trend analysis.
 * Stores metrics in SQLite via the storage layer.
 */

import { Type } from "@mariozechner/pi-ai";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { SQLiteStore } from "../../src/storage/sqlite-store.js";

let store: SQLiteStore | null = null;

function getStore(): SQLiteStore {
  if (!store) {
    store = new SQLiteStore();
  }
  return store;
}

export default function (pi: ExtensionAPI) {
  // Tool: record_metric
  pi.registerTool({
    name: "record_metric",
    label: "Record Metric",
    description:
      "Record a KPI measurement in the metrics database. Used for tracking quality objectives.",
    promptSnippet: "record_metric - Store a KPI value for dashboard tracking",
    promptGuidelines: [
      "Use when calculating or updating quality KPIs.",
      "Status should be 'met', 'at_risk', or 'not_met' based on value vs target.",
    ],
    parameters: Type.Object({
      kpi_name: Type.String({ description: "KPI identifier (e.g., 'customer_satisfaction')" }),
      value: Type.Number({ description: "Current value" }),
      target: Type.Number({ description: "Target value" }),
      unit: Type.Optional(Type.String({ description: "Unit (default: %)" })),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { kpi_name, value, target, unit = "%" } = params as {
        kpi_name: string; value: number; target: number; unit?: string;
      };

      const status = determineStatus(kpi_name, value, target);
      const s = getStore();

      const id = s.insertMetric({
        kpi_name,
        value,
        target,
        unit,
        status,
        timestamp: new Date().toISOString(),
      });

      // Check threshold and create alert if needed
      if (status === "not_met") {
        s.insertAlert({
          kpi_name,
          severity: "warning",
          message: `${kpi_name} is ${value}${unit}, below target ${target}${unit}`,
          acknowledged: false,
          timestamp: new Date().toISOString(),
        });
      }

      return {
        content: [{
          type: "text" as const,
          text: `Metric recorded: ${kpi_name} = ${value}${unit} (target: ${target}${unit}, status: ${status})`,
        }],
        details: { id, kpi_name, value, target, status },
      };
    },
  });

  // Tool: get_dashboard_data
  pi.registerTool({
    name: "get_dashboard_data",
    label: "Get Dashboard Data",
    description:
      "Get current dashboard summary including all KPIs, alerts, and issue counts.",
    promptSnippet: "get_dashboard_data - Retrieve current QMS dashboard status",
    promptGuidelines: [
      "Use to check overall QMS health.",
      "Returns metrics, alerts, context issue counts, and stakeholder count.",
    ],
    parameters: Type.Object({}),

    async execute() {
      const s = getStore();
      const summary = s.getDashboardSummary();

      const lines: string[] = [
        "# QMS Dashboard Summary",
        "",
        "## KPIs",
      ];

      if (summary.metrics.length === 0) {
        lines.push("No metrics recorded yet.");
      } else {
        lines.push("| KPI | Value | Target | Status |");
        lines.push("|-----|-------|--------|--------|");
        for (const m of summary.metrics) {
          lines.push(`| ${m.kpi_name} | ${m.value}${m.unit} | ${m.target}${m.unit} | ${m.status} |`);
        }
      }

      lines.push("", "## Alerts");
      if (summary.alerts.length === 0) {
        lines.push("No active alerts.");
      } else {
        for (const a of summary.alerts) {
          lines.push(`- [${a.severity.toUpperCase()}] ${a.kpi_name}: ${a.message}`);
        }
      }

      lines.push(
        "",
        "## Context",
        `- Internal issues: ${summary.issueCount.internal}`,
        `- External issues: ${summary.issueCount.external}`,
        `- Stakeholders tracked: ${summary.stakeholderCount}`,
      );

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
        details: summary,
      };
    },
  });

  // Tool: get_kpi_trend
  pi.registerTool({
    name: "get_kpi_trend",
    label: "Get KPI Trend",
    description: "Get historical trend data for a specific KPI over a number of days.",
    promptSnippet: "get_kpi_trend - View KPI history over time",
    promptGuidelines: ["Use for trend analysis and management review preparation."],
    parameters: Type.Object({
      kpi_name: Type.String({ description: "KPI name" }),
      days: Type.Optional(Type.Number({ description: "Number of days (default: 30)" })),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { kpi_name, days = 30 } = params as { kpi_name: string; days?: number };
      const s = getStore();
      const trend = s.getMetricTrend(kpi_name, days);

      if (trend.length === 0) {
        return {
          content: [{ type: "text" as const, text: `No trend data for ${kpi_name} in the last ${days} days.` }],
        };
      }

      const lines: string[] = [
        `# KPI Trend: ${kpi_name} (${days} days)`,
        "",
        "| Date | Value | Target | Status |",
        "|------|-------|--------|--------|",
        ...trend.map((m) => `| ${m.timestamp.split("T")[0]} | ${m.value}${m.unit} | ${m.target}${m.unit} | ${m.status} |`),
      ];

      const values = trend.map((m) => m.value);
      const direction = values.length >= 2
        ? values[values.length - 1] > values[0] ? "improving" : values[values.length - 1] < values[0] ? "declining" : "stable"
        : "insufficient data";

      lines.push("", `**Trend direction:** ${direction}`);

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
        details: { kpi_name, days, dataPoints: trend.length, direction },
      };
    },
  });
}

function determineStatus(kpiName: string, value: number, target: number): "met" | "at_risk" | "not_met" {
  // For "rate" KPIs (higher is better)
  const lowerIsBetter = kpiName.includes("defect") || kpiName.includes("complaint") || kpiName.includes("resolution");

  if (lowerIsBetter) {
    if (value <= target) return "met";
    if (value <= target * 1.2) return "at_risk";
    return "not_met";
  }

  // Higher is better (default)
  if (value >= target) return "met";
  if (value >= target * 0.9) return "at_risk";
  return "not_met";
}
