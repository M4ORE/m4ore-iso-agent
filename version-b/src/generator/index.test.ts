import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import { DocGenerator } from "./index.js";
import { DocStore } from "./doc-store.js";
import { RAGEngine } from "../rag/rag-engine.js";
import { createMockChat } from "../../tests/helpers/mock-llm.js";
import type { LLMMessage, LLMResponse } from "../llm/adapter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedPath = path.resolve(__dirname, "../../../shared");
const knowledgePath = path.resolve(sharedPath, "knowledge");

let db: Database.Database;
let tmpDir: string;
let generator: DocGenerator;
let rag: RAGEngine;

// Mock that returns realistic-looking gap analysis content
const gapAnalysisMock = async (messages: LLMMessage[]): Promise<LLMResponse> => ({
  content: `## Executive Summary

Overall compliance: 65%
Major gaps: 3 items

## Per-Clause Assessment

### Clause 4: Context of the Organization
- 4.1: Partial — SWOT analysis exists but not documented
- 4.2: Non-compliant — No formal stakeholder register

### Clause 7: Support
- 7.5: Non-compliant — No document control procedure

## Priority Gap List

1. Clause 7.5 — Critical — No document control
2. Clause 9.2 — High — No internal audit program

## Recommendations

- Immediate: Establish document control (QP-01)
- Short-term: Create stakeholder register
`,
  usage: { inputTokens: 500, outputTokens: 300 },
});

const procedureMock = async (messages: LLMMessage[]): Promise<LLMResponse> => ({
  content: `## Purpose

To establish a procedure for document control per ISO 9001:2015 Clause 7.5.

## Scope

Applies to all QMS documented information.

## References

- ISO 9001:2015 Clause 7.5

## Procedure

### 7.5.1 General
1. All documents must have unique identifiers
2. Documents must be reviewed and approved before issue

### 7.5.2 Creating and Updating
1. Use the standard template
2. Include version number and date
`,
  usage: { inputTokens: 400, outputTokens: 200 },
});

beforeEach(async () => {
  db = new Database(":memory:");
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "generator-test-"));
  const docStore = new DocStore(db, tmpDir);

  rag = new RAGEngine(knowledgePath);
  await rag.initialize();

  generator = new DocGenerator({
    ragEngine: rag,
    chatFn: gapAnalysisMock,
    docStore,
    sharedPath,
  });
});

afterEach(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("DocGenerator", () => {
  it("generates a gap-analysis document", async () => {
    const result = await generator.generate({
      docType: "gap-analysis",
      organizationContext: "A manufacturing company with 50 employees",
    });

    expect(result.docType).toBe("gap-analysis");
    expect(result.content).toContain("Executive Summary");
    expect(result.content).toContain("---"); // YAML frontmatter
    expect(result.metadata.status).toBe("draft");
    expect(result.metadata.skillUsed).toBe("gap-analysis");
    expect(result.usage?.inputTokens).toBe(500);
  });

  it("stores document to filesystem", async () => {
    const result = await generator.generate({
      docType: "gap-analysis",
      organizationContext: "Test company",
    });

    const filePath = path.join(tmpDir, "gap-analysis", `${result.id}.md`);
    expect(fs.existsSync(filePath)).toBe(true);
  });

  it("generates a procedure document", async () => {
    // Switch to procedure mock
    generator = new DocGenerator({
      ragEngine: rag,
      chatFn: procedureMock,
      docStore: new DocStore(db, tmpDir),
      sharedPath,
    });

    const result = await generator.generate({
      docType: "procedure",
      organizationContext: "IT services company",
      targetClauses: ["7.5"],
    });

    expect(result.docType).toBe("procedure");
    expect(result.content).toContain("Purpose");
    expect(result.content).toContain("Scope");
    expect(result.metadata.skillUsed).toBe("document-control");
  });

  it("passes target clauses and industry pack", async () => {
    const result = await generator.generate({
      docType: "gap-analysis",
      organizationContext: "Automotive parts manufacturer",
      targetClauses: ["4.1", "7.5"],
      industryPack: "manufacturing",
    });

    expect(result.metadata.clauses).toEqual(["4.1", "7.5"]);
  });

  it("rejects invalid input", async () => {
    await expect(
      generator.generate({ docType: "invalid" })
    ).rejects.toThrow("Invalid request");
  });

  it("rejects missing organization context", async () => {
    await expect(
      generator.generate({ docType: "gap-analysis" })
    ).rejects.toThrow("Invalid request");
  });

  it("includes usage information", async () => {
    const result = await generator.generate({
      docType: "gap-analysis",
      organizationContext: "Test",
    });

    expect(result.usage).toBeDefined();
    expect(result.usage!.inputTokens).toBe(500);
    expect(result.usage!.outputTokens).toBe(300);
  });
});
