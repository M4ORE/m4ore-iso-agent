import { describe, it, expect } from "vitest";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPromptAssets, assemblePrompt, type PromptContext } from "./prompt-assembler.js";
import type { GenerationRequest } from "./types.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedPath = path.resolve(__dirname, "../../../shared");

const baseRequest: GenerationRequest = {
  docType: "gap-analysis",
  organizationContext: "A manufacturing company with 50 employees, producing automotive parts.",
};

describe("loadPromptAssets", () => {
  it("loads correct skill for gap-analysis", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    expect(skill.name).toBe("gap-analysis");
    expect(souls.length).toBeGreaterThan(0);
    expect(souls[0].name).toBe("Regulatory Expert");
  });

  it("loads correct skill for procedure", () => {
    const { skill } = loadPromptAssets(sharedPath, {
      ...baseRequest,
      docType: "procedure",
    });
    expect(skill.name).toBe("document-control");
  });

  it("loads correct skill for risk-assessment", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, {
      ...baseRequest,
      docType: "risk-assessment",
    });
    expect(skill.name).toBe("risk-assessment");
    expect(souls[0].name).toContain("Risk");
  });
});

describe("assemblePrompt", () => {
  it("produces system + user messages", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: "ISO 9001:2015 Clause 4.1 requires...",
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages).toHaveLength(2);
    expect(messages[0].role).toBe("system");
    expect(messages[1].role).toBe("user");
  });

  it("system message contains soul identity", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: "clause content here",
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages[0].content).toContain("Regulatory Expert");
  });

  it("system message contains RAG context", () => {
    const ragContent = "ISO 9001:2015 Clause 8.5.1 — Production and service provision";
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: ragContent,
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages[0].content).toContain("ISO Knowledge Context");
    expect(messages[0].content).toContain(ragContent);
  });

  it("system message contains EXECUTE instructions", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: "",
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages[0].content).toContain("Generation Instructions");
  });

  it("user message contains organization context", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: "",
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages[1].content).toContain("Organization Context");
    expect(messages[1].content).toContain("manufacturing company");
  });

  it("user message includes target clauses when specified", () => {
    const request: GenerationRequest = {
      ...baseRequest,
      targetClauses: ["4.1", "7.5"],
      scope: "Documentation gaps only",
    };
    const { skill, souls } = loadPromptAssets(sharedPath, request);
    const ctx: PromptContext = { skill, souls, ragContext: "", request };

    const messages = assemblePrompt(ctx);
    expect(messages[1].content).toContain("4.1, 7.5");
    expect(messages[1].content).toContain("Documentation gaps only");
  });

  it("user message includes additional instructions", () => {
    const request: GenerationRequest = {
      ...baseRequest,
      additionalInstructions: "Focus on IATF requirements",
    };
    const { skill, souls } = loadPromptAssets(sharedPath, request);
    const ctx: PromptContext = { skill, souls, ragContext: "", request };

    const messages = assemblePrompt(ctx);
    expect(messages[1].content).toContain("IATF requirements");
  });

  it("omits RAG section when context is empty", () => {
    const { skill, souls } = loadPromptAssets(sharedPath, baseRequest);
    const ctx: PromptContext = {
      skill,
      souls,
      ragContext: "No relevant knowledge found.",
      request: baseRequest,
    };

    const messages = assemblePrompt(ctx);
    expect(messages[0].content).not.toContain("ISO Knowledge Context");
  });
});
