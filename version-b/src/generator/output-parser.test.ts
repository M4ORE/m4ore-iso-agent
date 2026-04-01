import { describe, it, expect } from "vitest";
import { parseOutput, validateStructure } from "./output-parser.js";

const sampleGapAnalysis = `
## Executive Summary

Overall compliance: 65%
Major gaps: 3 items

## Per-Clause Assessment

### Clause 4: Context of the Organization
- 4.1: Partial — SWOT analysis exists but incomplete
- 4.2: Non-compliant — No stakeholder register

### Clause 7: Support
- 7.5: Non-compliant — No document control procedure

## Priority Gap List

1. Clause 7.5 — Critical — No document control
2. Clause 9.2 — High — No internal audit program

## Recommendations

- Immediate: Establish document control procedure (QP-01)
- Short-term: Implement internal audit program
`;

const sampleProcedure = `
## Purpose

To establish and maintain a procedure for document control.

## Scope

This procedure applies to all QMS documents.

## Procedure

1. Document creation
2. Review and approval
3. Distribution
`;

describe("parseOutput", () => {
  it("wraps content with YAML frontmatter", () => {
    const result = parseOutput(sampleGapAnalysis, {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: ["regulatory-expert"],
    });

    expect(result.content).toMatch(/^---\n/);
    expect(result.content).toContain("doc_type: \"gap-analysis\"");
    expect(result.content).toContain("status: \"draft\"");
    expect(result.content).toContain("requires human review");
  });

  it("generates unique id", () => {
    const r1 = parseOutput("test", {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: [],
    });
    const r2 = parseOutput("test", {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: [],
    });
    expect(r1.id).not.toBe(r2.id);
  });

  it("detects ISO clauses from content", () => {
    const result = parseOutput(sampleGapAnalysis, {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: ["regulatory-expert"],
    });

    expect(result.metadata.clauses).toContain("4.1");
    expect(result.metadata.clauses).toContain("7.5");
    expect(result.metadata.clauses).toContain("9.2");
  });

  it("uses targetClauses when provided", () => {
    const result = parseOutput("some content", {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: [],
      targetClauses: ["4.1", "4.2"],
    });

    expect(result.metadata.clauses).toEqual(["4.1", "4.2"]);
  });

  it("includes usage when provided", () => {
    const result = parseOutput("content", {
      docType: "gap-analysis",
      skillUsed: "gap-analysis",
      soulsUsed: [],
      usage: { inputTokens: 100, outputTokens: 200 },
    });

    expect(result.usage).toEqual({ inputTokens: 100, outputTokens: 200 });
  });

  it("sets metadata correctly", () => {
    const result = parseOutput("content", {
      docType: "procedure",
      skillUsed: "document-control",
      soulsUsed: ["document-controller"],
    });

    expect(result.metadata.status).toBe("draft");
    expect(result.metadata.skillUsed).toBe("document-control");
    expect(result.metadata.soulsUsed).toEqual(["document-controller"]);
    expect(result.metadata.generatedAt).toBeTruthy();
  });
});

describe("validateStructure", () => {
  it("validates gap-analysis with all required sections", () => {
    const missing = validateStructure(sampleGapAnalysis, "gap-analysis");
    expect(missing).toEqual([]);
  });

  it("detects missing sections in gap-analysis", () => {
    const missing = validateStructure("## Just some content", "gap-analysis");
    expect(missing.length).toBeGreaterThan(0);
    expect(missing).toContain("executive summary");
  });

  it("validates procedure with required sections", () => {
    const missing = validateStructure(sampleProcedure, "procedure");
    expect(missing).toEqual([]);
  });

  it("detects missing sections in procedure", () => {
    const missing = validateStructure("## Random heading\nSome text", "procedure");
    expect(missing).toContain("purpose");
    expect(missing).toContain("scope");
  });

  it("handles empty content gracefully", () => {
    const missing = validateStructure("", "gap-analysis");
    expect(missing.length).toBeGreaterThan(0);
  });
});
