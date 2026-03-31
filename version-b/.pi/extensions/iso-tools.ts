/**
 * ISO Tools Extension — pi-mono tools for ISO 9001 operations.
 *
 * Registers tools that the LLM can call:
 * - clause_lookup: Look up ISO 9001 clause details
 * - compliance_check: Check document against ISO requirements
 * - load_soul: Load a soul definition for role switching
 */

import { Type } from "@mariozechner/pi-ai";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";

const SHARED_PATH = path.resolve(
  import.meta.dirname || __dirname,
  "../../../shared"
);

export default function (pi: ExtensionAPI) {
  // Tool: clause_lookup
  pi.registerTool({
    name: "clause_lookup",
    label: "ISO Clause Lookup",
    description:
      "Look up ISO 9001:2015 clause details. Returns requirements, procedures, and audit checkpoints for a specific clause.",
    promptSnippet:
      "clause_lookup - Look up ISO 9001 clause requirements and audit points",
    promptGuidelines: [
      "Use clause_lookup when the user asks about a specific ISO 9001 clause.",
      "Provide clause number like '4.1', '7.5', or '9.2'.",
      "After lookup, explain the requirements in context of the user's organization.",
    ],
    parameters: Type.Object({
      clause: Type.String({
        description: "ISO 9001 clause number (e.g., '4.1', '7.5', '9.2')",
      }),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { clause } = params as { clause: string };
      const mainClause = clause.split(".")[0];
      const filePath = path.join(
        SHARED_PATH,
        "knowledge",
        "iso9001",
        `clause-${mainClause}.md`
      );

      if (!fs.existsSync(filePath)) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Clause ${clause} not found. Available clauses: 4-10.`,
            },
          ],
        };
      }

      const raw = fs.readFileSync(filePath, "utf-8");
      const { content } = matter(raw);

      // If specific sub-clause requested, try to find that section
      if (clause.includes(".")) {
        const sectionPattern = new RegExp(
          `### ${clause.replace(".", "\\.")}[^#]*`,
          "s"
        );
        const match = content.match(sectionPattern);
        if (match) {
          return {
            content: [{ type: "text" as const, text: match[0].trim() }],
            details: { clause, file: filePath },
          };
        }
      }

      return {
        content: [{ type: "text" as const, text: content }],
        details: { clause, file: filePath },
      };
    },
  });

  // Tool: load_soul
  pi.registerTool({
    name: "load_soul",
    label: "Load Agent Soul",
    description:
      "Load a soul definition file to switch the agent's role/persona. Available souls: supervisor, regulatory-expert, auditor, document-analyzer, evidence-collector, risk-analyst, context-monitor, performance-monitor, document-controller, iso-core, trainer.",
    promptSnippet: "load_soul - Switch agent role by loading a soul definition",
    promptGuidelines: [
      "Use load_soul when switching between different ISO agent roles.",
      "Load the appropriate soul before executing related skills.",
      "The soul content should guide your behavior and expertise.",
    ],
    parameters: Type.Object({
      soul_name: Type.String({
        description:
          "Soul name (e.g., 'supervisor', 'auditor', 'iso-core')",
      }),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { soul_name } = params as { soul_name: string };
      const filePath = path.join(SHARED_PATH, "souls", `${soul_name}.md`);

      if (!fs.existsSync(filePath)) {
        const available = fs
          .readdirSync(path.join(SHARED_PATH, "souls"))
          .filter((f) => f.endsWith(".md"))
          .map((f) => f.replace(".md", ""));
        return {
          content: [
            {
              type: "text" as const,
              text: `Soul "${soul_name}" not found. Available: ${available.join(", ")}`,
            },
          ],
        };
      }

      const raw = fs.readFileSync(filePath, "utf-8");
      const { data: frontmatter, content } = matter(raw);

      return {
        content: [
          {
            type: "text" as const,
            text: `# Soul Loaded: ${frontmatter.name || soul_name}\n\n${content}`,
          },
        ],
        details: { soul: soul_name, ...frontmatter },
      };
    },
  });

  // Tool: list_skills
  pi.registerTool({
    name: "list_skills",
    label: "List ISO Skills",
    description:
      "List all available ISO 9001 agent skills with their triggers and descriptions.",
    promptSnippet: "list_skills - Show available ISO 9001 skills",
    promptGuidelines: [
      "Use list_skills to show the user what capabilities are available.",
    ],
    parameters: Type.Object({}),

    async execute(_toolCallId, _params, _signal, _onUpdate, _ctx) {
      const skillsDir = path.join(SHARED_PATH, "skills");
      const skills: string[] = [];

      if (fs.existsSync(skillsDir)) {
        for (const dir of fs.readdirSync(skillsDir)) {
          const skillFile = path.join(skillsDir, dir, "SKILL.md");
          if (fs.existsSync(skillFile)) {
            const raw = fs.readFileSync(skillFile, "utf-8");
            const { data } = matter(raw);
            skills.push(
              `- **${data.name || dir}**: ${data.description || "No description"} (ISO: ${(data.iso_clauses || []).join(", ")})`
            );
          }
        }
      }

      return {
        content: [
          {
            type: "text" as const,
            text: `# Available ISO 9001 Skills\n\n${skills.join("\n")}`,
          },
        ],
      };
    },
  });
}
