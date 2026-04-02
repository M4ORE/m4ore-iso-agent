import { describe, it, expect } from "vitest";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSkill } from "./skill-loader.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedPath = path.resolve(__dirname, "../../../shared");

describe("skill-loader", () => {
  it("loads gap-analysis skill with correct frontmatter", () => {
    const skill = loadSkill(sharedPath, "gap-analysis");
    expect(skill.name).toBe("gap-analysis");
    expect(skill.description).toContain("gap analysis");
    expect(skill.isoClauses).toContain("4");
    expect(skill.isoClauses).toContain("10");
    expect(skill.souls).toContain("regulatory-expert");
    expect(skill.workflow).toBe("PLAN -> REVIEW -> EXECUTE");
  });

  it("extracts EXECUTE section from gap-analysis", () => {
    const skill = loadSkill(sharedPath, "gap-analysis");
    expect(skill.executeSection).toContain("ISO 9001 clause");
    expect(skill.executeSection.length).toBeGreaterThan(100);
  });

  it("extracts Output Format section from gap-analysis", () => {
    const skill = loadSkill(sharedPath, "gap-analysis");
    expect(skill.outputFormatSection).toContain("gap_analysis");
    expect(skill.outputFormatSection).toContain("overall_score");
  });

  it("loads document-control skill", () => {
    const skill = loadSkill(sharedPath, "document-control");
    expect(skill.name).toBe("document-control");
    expect(skill.isoClauses).toContain("7.5");
  });

  it("loads risk-assessment skill", () => {
    const skill = loadSkill(sharedPath, "risk-assessment");
    expect(skill.name).toBe("risk-assessment");
  });

  it("loads training-plan skill", () => {
    const skill = loadSkill(sharedPath, "training-plan");
    expect(skill.name).toBe("training-plan");
  });

  it("throws for non-existent skill", () => {
    expect(() => loadSkill(sharedPath, "nonexistent-skill")).toThrow("Skill not found");
  });

  it("preserves full content", () => {
    const skill = loadSkill(sharedPath, "gap-analysis");
    expect(skill.fullContent).toContain("Gap Analysis");
    expect(skill.fullContent.length).toBeGreaterThan(500);
  });
});
