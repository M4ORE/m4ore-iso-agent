/**
 * DocGenerator — core service that orchestrates the full document generation pipeline.
 *
 * Flow: validate → load skill/soul → build RAG context → assemble prompt → call LLM → parse output → store
 */

import type { LLMMessage, LLMResponse } from "../llm/adapter.js";
import type { RAGEngine } from "../rag/rag-engine.js";
import type { GenerationRequest, GenerationResult } from "./types.js";
import { DOC_TYPE_TO_SKILL } from "./types.js";
import { validateRequest } from "./validators.js";
import { loadPromptAssets, assemblePrompt } from "./prompt-assembler.js";
import { parseOutput, validateStructure } from "./output-parser.js";
import { DocStore } from "./doc-store.js";

export type ChatFn = (messages: LLMMessage[]) => Promise<LLMResponse>;

export interface DocGeneratorConfig {
  ragEngine: RAGEngine;
  chatFn: ChatFn;
  docStore: DocStore;
  sharedPath: string;
}

export class DocGenerator {
  private rag: RAGEngine;
  private chatFn: ChatFn;
  private docStore: DocStore;
  private sharedPath: string;

  constructor(config: DocGeneratorConfig) {
    this.rag = config.ragEngine;
    this.chatFn = config.chatFn;
    this.docStore = config.docStore;
    this.sharedPath = config.sharedPath;
  }

  /**
   * Generate a QMS document based on the request.
   */
  async generate(input: unknown): Promise<GenerationResult> {
    // 1. Validate input
    const validation = validateRequest(input);
    if (!validation.success) {
      throw new Error(`Invalid request: ${validation.errors.join("; ")}`);
    }
    const request = validation.data as GenerationRequest;

    // 2. Load skill and soul definitions
    const { skill, souls } = loadPromptAssets(this.sharedPath, request);

    // 3. Build RAG knowledge context
    const ragContext = this.rag.isInitialized()
      ? this.rag.buildContext(
          `${request.docType} ${request.scope || ""} ${(request.targetClauses || []).join(" ")}`,
          {
            clauseFilter: request.targetClauses,
            layers: request.industryPack
              ? ["iso-9001", `industry-${request.industryPack}`]
              : undefined,
          }
        )
      : "";

    // 4. Assemble prompt
    const messages = assemblePrompt({
      skill,
      souls,
      ragContext,
      request,
    });

    // 5. Call LLM
    const response = await this.chatFn(messages);

    // 6. Parse output
    const skillName = DOC_TYPE_TO_SKILL[request.docType];
    const result = parseOutput(response.content, {
      docType: request.docType,
      skillUsed: skillName,
      soulsUsed: souls.map((s) => s.name),
      targetClauses: request.targetClauses,
      usage: response.usage,
    });

    // 7. Validate structure (log warning but don't fail)
    const missingSections = validateStructure(response.content, request.docType);
    if (missingSections.length > 0) {
      console.warn(
        `[DocGenerator] Warning: generated ${request.docType} missing sections: ${missingSections.join(", ")}`
      );
    }

    // 8. Store document
    this.docStore.save(result);

    return result;
  }
}

// Re-export key types for convenience
export { DOC_TYPES } from "./types.js";
export type { DocType, GenerationRequest, GenerationResult } from "./types.js";
export type { DocRecord } from "./doc-store.js";
export { DocStore } from "./doc-store.js";
