import { describe, it, expect } from "vitest";
import { validateRequest } from "./validators.js";
import { DOC_TYPES } from "./types.js";

describe("validateRequest", () => {
  const validInput = {
    docType: "gap-analysis",
    organizationContext: "A manufacturing company with 50 employees",
  };

  it("accepts valid minimal request", () => {
    const result = validateRequest(validInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.docType).toBe("gap-analysis");
      expect(result.data.organizationContext).toBe(validInput.organizationContext);
    }
  });

  it("accepts valid request with all optional fields", () => {
    const result = validateRequest({
      ...validInput,
      targetClauses: ["4.1", "7.5"],
      industryPack: "manufacturing",
      scope: "Full QMS gap analysis",
      additionalInstructions: "Focus on documentation gaps",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.targetClauses).toEqual(["4.1", "7.5"]);
      expect(result.data.industryPack).toBe("manufacturing");
    }
  });

  it("rejects invalid docType", () => {
    const result = validateRequest({ ...validInput, docType: "invalid" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0]).toContain("docType");
    }
  });

  it("rejects empty organizationContext", () => {
    const result = validateRequest({ ...validInput, organizationContext: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errors[0]).toContain("organizationContext");
    }
  });

  it("rejects missing organizationContext", () => {
    const result = validateRequest({ docType: "gap-analysis" });
    expect(result.success).toBe(false);
  });

  it("rejects completely invalid input", () => {
    const result = validateRequest(null);
    expect(result.success).toBe(false);
  });

  it("rejects non-object input", () => {
    const result = validateRequest("not an object");
    expect(result.success).toBe(false);
  });

  it("accepts all valid doc types", () => {
    for (const docType of DOC_TYPES) {
      const result = validateRequest({ docType, organizationContext: "test" });
      expect(result.success).toBe(true);
    }
  });
});
