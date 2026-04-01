/**
 * Parses and validates LLM output, adds YAML frontmatter metadata.
 * Ensures generated documents have required structure per doc type.
 */

import { randomUUID } from "node:crypto";
import type { DocType, GenerationResult, GenerationMetadata } from "./types.js";

/** Required sections per document type (case-insensitive heading check) */
const REQUIRED_SECTIONS: Record<DocType, string[]> = {
  "gap-analysis": ["executive summary", "per-clause assessment", "recommendation"],
  "risk-assessment": ["risk"],
  procedure: ["purpose", "scope", "procedure"],
  "training-plan": ["training"],
  "document-review": ["review", "finding"],
  "management-review": ["management review"],
};

export interface ParseOptions {
  docType: DocType;
  skillUsed: string;
  soulsUsed: string[];
  targetClauses?: string[];
  usage?: { inputTokens: number; outputTokens: number };
}

/**
 * Parse LLM raw output into a structured GenerationResult.
 */
export function parseOutput(rawContent: string, options: ParseOptions): GenerationResult {
  const id = randomUUID();
  const now = new Date().toISOString();
  const clauses = options.targetClauses || detectClauses(rawContent);

  const metadata: GenerationMetadata = {
    clauses,
    generatedAt: now,
    status: "draft",
    skillUsed: options.skillUsed,
    soulsUsed: options.soulsUsed,
  };

  // Build the final document with YAML frontmatter
  const frontmatter = buildFrontmatter(id, options.docType, metadata);
  const content = `${frontmatter}\n\n${rawContent.trim()}`;

  return {
    id,
    docType: options.docType,
    content,
    metadata,
    usage: options.usage,
  };
}

/**
 * Validate that the generated content has required sections.
 * Returns list of missing sections (empty = valid).
 */
export function validateStructure(rawContent: string, docType: DocType): string[] {
  const required = REQUIRED_SECTIONS[docType] || [];
  const contentLower = rawContent.toLowerCase();

  return required.filter((section) => !contentLower.includes(section));
}

/**
 * Detect ISO clause references in the content (e.g. "4.1", "Clause 8.5.1").
 */
function detectClauses(content: string): string[] {
  const clausePattern = /\b(?:clause\s+)?(\d{1,2}(?:\.\d{1,2}){0,2})\b/gi;
  const matches = new Set<string>();

  let match;
  while ((match = clausePattern.exec(content)) !== null) {
    const num = match[1];
    const major = parseInt(num.split(".")[0], 10);
    // ISO 9001 clauses are 4-10
    if (major >= 4 && major <= 10) {
      matches.add(num);
    }
  }

  return [...matches].sort();
}

function buildFrontmatter(
  id: string,
  docType: DocType,
  metadata: GenerationMetadata
): string {
  const lines = [
    "---",
    `id: "${id}"`,
    `doc_type: "${docType}"`,
    `status: "${metadata.status}"`,
    `generated_at: "${metadata.generatedAt}"`,
    `clauses: [${metadata.clauses.map((c) => `"${c}"`).join(", ")}]`,
    `skill_used: "${metadata.skillUsed}"`,
    `souls_used: [${metadata.soulsUsed.map((s) => `"${s}"`).join(", ")}]`,
    `note: "AI-generated draft — requires human review and approval"`,
    "---",
  ];
  return lines.join("\n");
}
