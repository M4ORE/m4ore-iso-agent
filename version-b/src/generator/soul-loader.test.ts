import { describe, it, expect } from "vitest";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSoul, loadSouls } from "./soul-loader.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedPath = path.resolve(__dirname, "../../../shared");

describe("soul-loader", () => {
  it("loads regulatory-expert soul", () => {
    const soul = loadSoul(sharedPath, "regulatory-expert");
    expect(soul.name).toBe("Regulatory Expert");
    expect(soul.identity).toContain("ISO 9001");
    expect(soul.identity).toContain("Behavioral Rules");
  });

  it("loads document-controller soul", () => {
    const soul = loadSoul(sharedPath, "document-controller");
    expect(soul.name).toBe("Document Controller");
    expect(soul.identity).toContain("version control");
  });

  it("loads risk-analyst soul", () => {
    const soul = loadSoul(sharedPath, "risk-analyst");
    expect(soul.name).toContain("Risk");
  });

  it("loads trainer soul", () => {
    const soul = loadSoul(sharedPath, "trainer");
    expect(soul.name).toContain("Trainer");
  });

  it("extracts identity with expertise and behavioral rules", () => {
    const soul = loadSoul(sharedPath, "regulatory-expert");
    // Should contain Identity, Expertise, and Behavioral Rules sections
    expect(soul.identity).toContain("Identity");
    expect(soul.identity).toContain("Expertise");
    expect(soul.identity).toContain("Behavioral Rules");
  });

  it("preserves full content", () => {
    const soul = loadSoul(sharedPath, "regulatory-expert");
    expect(soul.fullContent.length).toBeGreaterThan(200);
  });

  it("throws for non-existent soul", () => {
    expect(() => loadSoul(sharedPath, "nonexistent-soul")).toThrow("Soul not found");
  });

  it("loads multiple souls", () => {
    const souls = loadSouls(sharedPath, ["regulatory-expert", "supervisor"]);
    expect(souls).toHaveLength(2);
    expect(souls[0].name).toBe("Regulatory Expert");
    expect(souls[1].name).toBe("Supervisor");
  });
});
