/**
 * Document Analyzer Extension
 *
 * Parses and analyzes QMS documents (Markdown, YAML, PDF, Word, Excel).
 * Classifies documents by type and maps to ISO clauses.
 */

import { Type } from "@mariozechner/pi-ai";
import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import * as fs from "node:fs";
import * as path from "node:path";
import matter from "gray-matter";

interface DocumentInfo {
  path: string;
  name: string;
  type: "procedure" | "form" | "record" | "policy" | "report" | "unknown";
  format: string;
  size: number;
  modified: string;
  frontmatter?: Record<string, unknown>;
  preview?: string;
  isoClauseRefs?: string[];
}

export default function (pi: ExtensionAPI) {
  // Tool: analyze_document
  pi.registerTool({
    name: "analyze_document",
    label: "Analyze Document",
    description:
      "Parse and analyze a QMS document. Supports Markdown, YAML, and plain text. Returns classification, ISO clause references, and content preview.",
    promptSnippet:
      "analyze_document - Parse and classify a QMS document",
    promptGuidelines: [
      "Use when reviewing or classifying QMS documents.",
      "Supports .md, .yaml, .yml, .txt files directly.",
      "For .pdf/.docx/.xlsx, use specialized tools (read_excel for Excel).",
    ],
    parameters: Type.Object({
      file_path: Type.String({ description: "Path to the document" }),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { file_path } = params as { file_path: string };
      const resolvedPath = path.resolve(file_path);

      if (!fs.existsSync(resolvedPath)) {
        return {
          content: [
            { type: "text" as const, text: `File not found: ${resolvedPath}` },
          ],
        };
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      const stat = fs.statSync(resolvedPath);
      const name = path.basename(resolvedPath);

      const info: DocumentInfo = {
        path: resolvedPath,
        name,
        type: classifyDocument(name),
        format: ext,
        size: stat.size,
        modified: stat.mtime.toISOString(),
      };

      if ([".md", ".yaml", ".yml", ".txt"].includes(ext)) {
        const content = fs.readFileSync(resolvedPath, "utf-8");

        if (ext === ".md") {
          const { data, content: body } = matter(content);
          info.frontmatter = data;
          info.preview = body.slice(0, 500);
          info.isoClauseRefs = extractClauseRefs(body);
        } else if (ext === ".yaml" || ext === ".yml") {
          info.preview = content.slice(0, 500);
          info.isoClauseRefs = extractClauseRefs(content);
        } else {
          info.preview = content.slice(0, 500);
        }
      }

      const lines: string[] = [
        `# Document Analysis: ${info.name}`,
        "",
        `- **Type:** ${info.type}`,
        `- **Format:** ${info.format}`,
        `- **Size:** ${(info.size / 1024).toFixed(1)} KB`,
        `- **Modified:** ${info.modified}`,
      ];

      if (info.frontmatter && Object.keys(info.frontmatter).length > 0) {
        lines.push("", "## Frontmatter");
        for (const [key, val] of Object.entries(info.frontmatter)) {
          lines.push(`- **${key}:** ${JSON.stringify(val)}`);
        }
      }

      if (info.isoClauseRefs && info.isoClauseRefs.length > 0) {
        lines.push("", `## ISO Clause References: ${info.isoClauseRefs.join(", ")}`);
      }

      if (info.preview) {
        lines.push("", "## Content Preview", "```", info.preview, "```");
      }

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
        details: info,
      };
    },
  });

  // Tool: scan_documents
  pi.registerTool({
    name: "scan_documents",
    label: "Scan QMS Documents",
    description:
      "Scan a directory and classify all QMS documents found. Returns a summary of document types and ISO clause coverage.",
    promptSnippet: "scan_documents - Inventory and classify QMS documents in a folder",
    promptGuidelines: [
      "Use for evidence collection or gap analysis preparation.",
      "Scans recursively for .md, .yaml, .pdf, .docx, .xlsx files.",
    ],
    parameters: Type.Object({
      directory: Type.String({ description: "Directory to scan" }),
    }),

    async execute(_toolCallId, params, _signal, _onUpdate, _ctx) {
      const { directory } = params as { directory: string };
      const resolvedDir = path.resolve(directory);

      if (!fs.existsSync(resolvedDir)) {
        return {
          content: [
            { type: "text" as const, text: `Directory not found: ${resolvedDir}` },
          ],
        };
      }

      const files = scanDir(resolvedDir);
      const documents: DocumentInfo[] = files.map((f) => {
        const stat = fs.statSync(f);
        const name = path.basename(f);
        const info: DocumentInfo = {
          path: f,
          name,
          type: classifyDocument(name),
          format: path.extname(f).toLowerCase(),
          size: stat.size,
          modified: stat.mtime.toISOString(),
        };

        // Quick clause ref extraction for markdown/yaml
        const ext = path.extname(f).toLowerCase();
        if ([".md", ".yaml", ".yml"].includes(ext)) {
          try {
            const content = fs.readFileSync(f, "utf-8").slice(0, 2000);
            info.isoClauseRefs = extractClauseRefs(content);
          } catch { /* skip */ }
        }

        return info;
      });

      const typeCounts = new Map<string, number>();
      const allClauses = new Set<string>();
      for (const doc of documents) {
        typeCounts.set(doc.type, (typeCounts.get(doc.type) || 0) + 1);
        doc.isoClauseRefs?.forEach((c) => allClauses.add(c.split(".")[0]));
      }

      const lines: string[] = [
        `# Document Scan: ${resolvedDir}`,
        `Total files: ${documents.length}`,
        "",
        "## By Type",
        ...[...typeCounts.entries()].map(([t, c]) => `- ${t}: ${c}`),
        "",
        `## ISO Clause Coverage: ${[...allClauses].sort().join(", ") || "None detected"}`,
        "",
        "## Document List",
        "| File | Type | Format | Size | Modified |",
        "|------|------|--------|------|----------|",
        ...documents.map(
          (d) =>
            `| ${d.name} | ${d.type} | ${d.format} | ${(d.size / 1024).toFixed(1)}KB | ${d.modified.split("T")[0]} |`
        ),
      ];

      return {
        content: [{ type: "text" as const, text: lines.join("\n") }],
        details: {
          total: documents.length,
          types: Object.fromEntries(typeCounts),
          clauseCoverage: [...allClauses].sort(),
        },
      };
    },
  });
}

function classifyDocument(filename: string): DocumentInfo["type"] {
  const lower = filename.toLowerCase();
  if (lower.startsWith("qp-") || lower.includes("procedure")) return "procedure";
  if (lower.startsWith("qf-") || lower.includes("schema") || lower.includes("form")) return "form";
  if (lower.startsWith("qr-") || lower.includes("record")) return "record";
  if (lower.includes("policy") || lower.includes("soul") || lower.startsWith("qm-")) return "policy";
  if (lower.includes("report") || lower.includes("review") || lower.includes("audit")) return "report";
  return "unknown";
}

function extractClauseRefs(content: string): string[] {
  const refs = new Set<string>();
  // Match patterns like "4.1", "8.3.4", "ISO 9001 clause 7.5"
  const matches = content.matchAll(/\b(\d{1,2}\.\d{1,2}(?:\.\d{1,2})?)\b/g);
  for (const m of matches) {
    const num = m[1];
    const mainClause = parseInt(num.split(".")[0]);
    if (mainClause >= 4 && mainClause <= 10) {
      refs.add(num);
    }
  }
  return [...refs].sort();
}

function scanDir(dir: string): string[] {
  const results: string[] = [];
  const validExts = new Set([".md", ".yaml", ".yml", ".pdf", ".docx", ".xlsx", ".txt"]);

  function walk(currentDir: string) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory() && !entry.name.startsWith(".") && entry.name !== "node_modules") {
        walk(fullPath);
      } else if (entry.isFile() && validExts.has(path.extname(entry.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  }

  walk(dir);
  return results;
}
