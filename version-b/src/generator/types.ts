/**
 * Core types for the QMS document generator.
 * Phase 1 supports 6 document types matching existing SKILL.md definitions.
 */

/** Supported document types — each maps to a skill in shared/skills/ */
export const DOC_TYPES = [
  "procedure",
  "gap-analysis",
  "risk-assessment",
  "training-plan",
  "document-review",
  "management-review",
] as const;

export type DocType = (typeof DOC_TYPES)[number];

/** Maps DocType to the skill directory name in shared/skills/ */
export const DOC_TYPE_TO_SKILL: Record<DocType, string> = {
  procedure: "document-control",
  "gap-analysis": "gap-analysis",
  "risk-assessment": "risk-assessment",
  "training-plan": "training-plan",
  "document-review": "document-review",
  "management-review": "management-review",
};

/** Maps DocType to the primary soul(s) for prompt assembly */
export const DOC_TYPE_TO_SOULS: Record<DocType, string[]> = {
  procedure: ["document-controller"],
  "gap-analysis": ["regulatory-expert", "supervisor"],
  "risk-assessment": ["risk-analyst"],
  "training-plan": ["trainer"],
  "document-review": ["document-analyzer"],
  "management-review": ["supervisor"],
};

/** Input to the document generator */
export interface GenerationRequest {
  docType: DocType;
  organizationContext: string;
  targetClauses?: string[];
  industryPack?: string;
  scope?: string;
  additionalInstructions?: string;
}

/** Output from the document generator */
export interface GenerationResult {
  id: string;
  docType: DocType;
  content: string;
  metadata: GenerationMetadata;
  usage?: { inputTokens: number; outputTokens: number };
}

export interface GenerationMetadata {
  clauses: string[];
  generatedAt: string;
  status: "draft";
  skillUsed: string;
  soulsUsed: string[];
}

/** Parsed SKILL.md structure */
export interface SkillDefinition {
  name: string;
  description: string;
  version: string;
  isoClauses: string[];
  triggers: string[];
  input: string;
  output: string;
  souls: string[];
  workflow: string;
  executeSection: string;
  outputFormatSection: string;
  fullContent: string;
}

/** Parsed soul.md structure */
export interface SoulDefinition {
  name: string;
  identity: string;
  fullContent: string;
}
