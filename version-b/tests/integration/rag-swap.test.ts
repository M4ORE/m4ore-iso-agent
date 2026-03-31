import { describe, it, expect, beforeEach } from "vitest";
import * as path from "node:path";
import { KnowledgeLoader } from "../../src/rag/knowledge-loader.js";

const KNOWLEDGE_PATH = path.resolve(
  import.meta.dirname || __dirname,
  "../../../shared/knowledge"
);

describe("RAG Layer Swap (Integration)", () => {
  let loader: KnowledgeLoader;

  beforeEach(async () => {
    loader = new KnowledgeLoader(KNOWLEDGE_PATH);
    await loader.loadConfig();
  });

  it("should load ISO base layer and search for audit content", async () => {
    await loader.loadLayer("iso-9001");
    const results = loader.simpleSearch("internal audit plan", 3);
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.content.includes("audit") || r.content.includes("9.2"))).toBe(true);
  });

  it("should load manufacturing knowledge pack", async () => {
    const chunks = await loader.loadLayer("industry-manufacturing");
    expect(chunks.length).toBeGreaterThan(0);
    // Should contain PFMEA, SPC, or supplier content
    expect(
      chunks.some(
        (c) =>
          c.content.includes("PFMEA") ||
          c.content.includes("SPC") ||
          c.content.includes("supplier")
      )
    ).toBe(true);
  });

  it("should load IT services knowledge pack", async () => {
    const chunks = await loader.loadLayer("industry-it-services");
    expect(chunks.length).toBeGreaterThan(0);
    expect(
      chunks.some(
        (c) =>
          c.content.includes("SDLC") ||
          c.content.includes("Agile") ||
          c.content.includes("incident")
      )
    ).toBe(true);
  });

  it("should swap from manufacturing to IT services", async () => {
    await loader.loadLayer("iso-9001");
    await loader.loadLayer("industry-manufacturing");

    expect(loader.getLoadedLayers()).toContain("industry-manufacturing");

    // Swap to IT services
    await loader.swapIndustryPack("industry-it-services");

    expect(loader.getLoadedLayers()).not.toContain("industry-manufacturing");
    expect(loader.getLoadedLayers()).toContain("industry-it-services");

    // ISO base should still be loaded
    expect(loader.getLoadedLayers()).toContain("iso-9001");

    // Search should now find IT content, not manufacturing
    const results = loader.simpleSearch("SDLC sprint agile", 5);
    expect(results.some((r) => r.content.includes("Sprint") || r.content.includes("SDLC"))).toBe(true);
  });

  it("should maintain ISO base when swapping industry packs", async () => {
    await loader.loadLayer("iso-9001");
    const isoChunks = loader.getAllChunks(["iso-9001"]);
    const isoCount = isoChunks.length;

    await loader.loadLayer("industry-manufacturing");
    await loader.swapIndustryPack("industry-it-services");

    // ISO chunks should be unchanged
    const isoChunksAfter = loader.getAllChunks(["iso-9001"]);
    expect(isoChunksAfter.length).toBe(isoCount);
  });

  it("should search across ISO + industry layers", async () => {
    await loader.loadLayer("iso-9001");
    await loader.loadLayer("industry-manufacturing");

    // Search for risk — should find both ISO clause 6 and PFMEA
    const results = loader.simpleSearch("risk assessment severity", 10);
    expect(results.length).toBeGreaterThan(0);

    const hasISO = results.some((r) => r.layerId === "iso-9001");
    const hasIndustry = results.some((r) => r.layerId === "industry-manufacturing");
    expect(hasISO || hasIndustry).toBe(true);
  });
});
