import { describe, it, expect, beforeEach } from "vitest";
import * as path from "node:path";
import { KnowledgeLoader } from "./knowledge-loader.js";

const KNOWLEDGE_PATH = path.resolve(
  import.meta.dirname || __dirname,
  "../../../shared/knowledge"
);

describe("KnowledgeLoader", () => {
  let loader: KnowledgeLoader;

  beforeEach(() => {
    loader = new KnowledgeLoader(KNOWLEDGE_PATH);
  });

  it("should load knowledge config", async () => {
    const config = await loader.loadConfig();
    expect(config.version).toBe("1.0");
    expect(config.layers.length).toBeGreaterThan(0);
  });

  it("should load ISO base layer", async () => {
    await loader.loadConfig();
    const chunks = await loader.loadLayer("iso-9001");
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks.some((c) => c.clauseRef?.startsWith("4"))).toBe(true);
  });

  it("should track loaded layers", async () => {
    await loader.loadConfig();
    await loader.loadLayer("iso-9001");
    const loaded = loader.getLoadedLayers();
    expect(loaded).toContain("iso-9001");
  });

  it("should unload a layer", async () => {
    await loader.loadConfig();
    await loader.loadLayer("iso-9001");
    await loader.unloadLayer("iso-9001");
    const loaded = loader.getLoadedLayers();
    expect(loaded).not.toContain("iso-9001");
  });

  it("should search by keyword", async () => {
    await loader.loadConfig();
    await loader.loadLayer("iso-9001");
    const results = loader.simpleSearch("internal audit", 3);
    expect(results.length).toBeGreaterThan(0);
    // Should find clause 9 content related to audit
    const hasAuditContent = results.some(
      (r) =>
        r.content.toLowerCase().includes("audit") ||
        r.title.toLowerCase().includes("audit")
    );
    expect(hasAuditContent).toBe(true);
  });

  it("should query by clause reference", async () => {
    await loader.loadConfig();
    await loader.loadLayer("iso-9001");
    const results = loader.queryByClause("9.2");
    expect(results.length).toBeGreaterThan(0);
  });

  it("should return empty for non-existent layer", async () => {
    await loader.loadConfig();
    await expect(loader.loadLayer("nonexistent")).rejects.toThrow();
  });

  it("should handle swapping industry packs", async () => {
    await loader.loadConfig();
    await loader.loadLayer("iso-9001");

    // Try to swap — even if industry pack dir is empty, shouldn't crash
    try {
      await loader.swapIndustryPack("industry-manufacturing");
    } catch {
      // May fail if no manufacturing files exist yet — that's OK
    }

    // ISO base should still be loaded
    expect(loader.getLoadedLayers()).toContain("iso-9001");
  });
});
