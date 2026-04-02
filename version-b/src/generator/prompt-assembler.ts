/**
 * Composes LLM prompts by layering Soul + RAG Knowledge + Skill instructions.
 * This is the core of the document generator — it assembles the context
 * that guides the LLM to produce structured QMS documents.
 */

import type { LLMMessage } from "../llm/adapter.js";
import type { GenerationRequest, SkillDefinition, SoulDefinition } from "./types.js";
import { DOC_TYPE_TO_SKILL, DOC_TYPE_TO_SOULS } from "./types.js";
import { loadSkill } from "./skill-loader.js";
import { loadSouls } from "./soul-loader.js";

export interface PromptContext {
  skill: SkillDefinition;
  souls: SoulDefinition[];
  ragContext: string;
  request: GenerationRequest;
}

/**
 * Load the skill and souls for a given request.
 */
export function loadPromptAssets(
  sharedPath: string,
  request: GenerationRequest
): { skill: SkillDefinition; souls: SoulDefinition[] } {
  const skillName = DOC_TYPE_TO_SKILL[request.docType];
  const soulNames = DOC_TYPE_TO_SOULS[request.docType];

  const skill = loadSkill(sharedPath, skillName);
  const souls = loadSouls(sharedPath, soulNames);

  return { skill, souls };
}

/**
 * Assemble the full prompt messages from context.
 */
export function assemblePrompt(ctx: PromptContext): LLMMessage[] {
  const systemContent = buildSystemMessage(ctx);
  const userContent = buildUserMessage(ctx.request);

  return [
    { role: "system", content: systemContent },
    { role: "user", content: userContent },
  ];
}

function buildSystemMessage(ctx: PromptContext): string {
  const parts: string[] = [];

  // 1. Soul persona
  const soulContent = ctx.souls
    .map((s) => s.identity || s.fullContent)
    .join("\n\n---\n\n");
  parts.push(soulContent);

  // 2. RAG knowledge context
  if (ctx.ragContext && ctx.ragContext !== "No relevant knowledge found.") {
    parts.push(`## ISO Knowledge Context\n\n${ctx.ragContext}`);
  }

  // 3. Skill EXECUTE instructions
  if (ctx.skill.executeSection) {
    parts.push(`## Generation Instructions\n\n${ctx.skill.executeSection}`);
  }

  // 4. Output format
  if (ctx.skill.outputFormatSection) {
    parts.push(`## Output Format\n\n${ctx.skill.outputFormatSection}`);
  }

  return parts.join("\n\n---\n\n");
}

function buildUserMessage(request: GenerationRequest): string {
  const parts: string[] = [];

  parts.push(`## Organization Context\n\n${request.organizationContext}`);

  const details: string[] = [`- Document Type: ${request.docType}`];

  if (request.targetClauses?.length) {
    details.push(`- Target Clauses: ${request.targetClauses.join(", ")}`);
  }

  if (request.scope) {
    details.push(`- Scope: ${request.scope}`);
  }

  if (request.additionalInstructions) {
    details.push(`- Additional Instructions: ${request.additionalInstructions}`);
  }

  parts.push(`## Generation Request\n\n${details.join("\n")}`);

  return parts.join("\n\n");
}
