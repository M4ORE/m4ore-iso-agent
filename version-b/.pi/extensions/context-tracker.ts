/**
 * Context Tracker Extension
 *
 * Tracks internal/external issues (Clause 4.1) and stakeholders (Clause 4.2).
 * Stores data in SQLite for dashboard visualization.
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
  // Tool: add_context_issue
  pi.registerTool({
    name: "add_context_issue",
    label: "Add Context Issue",
    description:
      "Record an internal or external issue affecting the QMS (Clause 4.1). Used for context monitoring.",
    promptSnippet: "add_context_issue - Log an internal/external issue",
    promptGuidelines: [
      "Use when identifying organizational context changes.",
      "Type: 'internal' or 'external'.",
      "Categories: culture, resource, strategy, technology (internal); market, regulatory, competition, supply_chain, technology (external).",
    ],
    parameters: Type.Object({
      type: Type.Union([Type.Literal("internal"), Type.Literal("external")]),
      category: Type.String({ description: "Issue category" }),
      description: Type.String({ description: "Issue description" }),
      impact_level: Type.Optional(
        Type.Union([Type.Literal("low"), Type.Literal("medium"), Type.Literal("high"), Type.Literal("critical")])
      ),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { type, category, description, impact_level = "medium" } = params as {
        type: "internal" | "external";
        category: string;
        description: string;
        impact_level?: string;
      };

      const s = getStore();
      const db = (s as any).db;
      const stmt = db.prepare(
        `INSERT INTO context_issues (type, category, description, impact_level, status)
         VALUES (?, ?, ?, ?, 'active')`
      );
      const result = stmt.run(type, category, description, impact_level);

      return {
        content: [{
          type: "text" as const,
          text: `Context issue recorded:\n- Type: ${type}\n- Category: ${category}\n- Impact: ${impact_level}\n- Description: ${description}`,
        }],
        details: { id: result.lastInsertRowid, type, category, impact_level },
      };
    },
  });

  // Tool: add_stakeholder
  pi.registerTool({
    name: "add_stakeholder",
    label: "Add Stakeholder",
    description:
      "Register an interested party in the stakeholder tracker (Clause 4.2).",
    promptSnippet: "add_stakeholder - Register an interested party",
    promptGuidelines: [
      "Use when identifying or updating stakeholders.",
      "Categories: customer, employee, supplier, shareholder, regulator, community.",
    ],
    parameters: Type.Object({
      name: Type.String({ description: "Stakeholder name or group" }),
      category: Type.String({ description: "Stakeholder category" }),
      needs: Type.Array(Type.String(), { description: "Needs and expectations" }),
      impact: Type.Optional(
        Type.Union([Type.Literal("low"), Type.Literal("medium"), Type.Literal("high"), Type.Literal("critical")])
      ),
      influence: Type.Optional(
        Type.Union([Type.Literal("low"), Type.Literal("medium"), Type.Literal("high")])
      ),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { name, category, needs, impact = "medium", influence = "medium" } = params as {
        name: string; category: string; needs: string[];
        impact?: string; influence?: string;
      };

      const s = getStore();
      const db = (s as any).db;
      const stmt = db.prepare(
        `INSERT INTO stakeholders (name, category, needs, impact, influence)
         VALUES (?, ?, ?, ?, ?)`
      );
      const result = stmt.run(name, category, JSON.stringify(needs), impact, influence);

      return {
        content: [{
          type: "text" as const,
          text: `Stakeholder registered:\n- Name: ${name}\n- Category: ${category}\n- Impact: ${impact}\n- Influence: ${influence}\n- Needs: ${needs.join(", ")}`,
        }],
        details: { id: result.lastInsertRowid, name, category, impact, influence },
      };
    },
  });

  // Tool: get_context_summary
  pi.registerTool({
    name: "get_context_summary",
    label: "Get Context Summary",
    description:
      "Get a summary of all tracked context issues and stakeholders for Clause 4 review.",
    promptSnippet: "get_context_summary - Review Clause 4 context and stakeholders",
    promptGuidelines: [
      "Use for context review reports and management review preparation.",
    ],
    parameters: Type.Object({}),

    async execute() {
      const s = getStore();
      const issues = s.getContextIssues();
      const stakeholders = s.getStakeholders();

      const internal = issues.filter((i: any) => i.type === "internal");
      const external = issues.filter((i: any) => i.type === "external");

      const lines: string[] = [
        "# Context & Stakeholder Summary (Clause 4)",
        "",
        `## Internal Issues (${internal.length})`,
      ];

      if (internal.length === 0) {
        lines.push("No internal issues tracked.");
      } else {
        lines.push("| Category | Description | Impact | Status |");
        lines.push("|----------|-------------|--------|--------|");
        for (const i of internal as any[]) {
          lines.push(`| ${i.category} | ${i.description} | ${i.impact_level} | ${i.status} |`);
        }
      }

      lines.push("", `## External Issues (${external.length})`);
      if (external.length === 0) {
        lines.push("No external issues tracked.");
      } else {
        lines.push("| Category | Description | Impact | Status |");
        lines.push("|----------|-------------|--------|--------|");
        for (const i of external as any[]) {
          lines.push(`| ${i.category} | ${i.description} | ${i.impact_level} | ${i.status} |`);
        }
      }

      lines.push("", `## Stakeholders (${stakeholders.length})`);
      if (stakeholders.length === 0) {
        lines.push("No stakeholders tracked.");
      } else {
        lines.push("| Name | Category | Impact | Influence | Needs |");
        lines.push("|------|----------|--------|-----------|-------|");
        for (const s of stakeholders as any[]) {
          const needs = JSON.parse(s.needs || "[]").join("; ");
          lines.push(`| ${s.name} | ${s.category} | ${s.impact} | ${s.influence} | ${needs} |`);
        }
      }

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
        details: {
          internalIssues: internal.length,
          externalIssues: external.length,
          stakeholders: stakeholders.length,
        },
      };
    },
  });
}
