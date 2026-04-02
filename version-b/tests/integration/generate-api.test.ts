/**
 * Integration test for the /api/generate endpoints.
 * Uses mock LLM to test the full pipeline without requiring a real LLM.
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import Database from "better-sqlite3";
import { RAGEngine } from "../../src/rag/rag-engine.js";
import { DocGenerator, DOC_TYPES, DocStore } from "../../src/generator/index.js";
import type { LLMMessage, LLMResponse } from "../../src/llm/adapter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sharedPath = path.resolve(__dirname, "../../../shared");
const knowledgePath = path.resolve(sharedPath, "knowledge");

let app: Hono;
let db: Database.Database;
let tmpDir: string;

const mockChat = async (messages: LLMMessage[]): Promise<LLMResponse> => ({
  content: `## Executive Summary\n\nOverall compliance: 70%\n\n## Per-Clause Assessment\n\n### Clause 4\n- 4.1: Partial\n\n## Recommendations\n\n- Establish document control`,
  usage: { inputTokens: 100, outputTokens: 50 },
});

beforeEach(async () => {
  db = new Database(":memory:");
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "gen-api-test-"));

  const rag = new RAGEngine(knowledgePath);
  await rag.initialize();

  const docStore = new DocStore(db, tmpDir);
  const generator = new DocGenerator({
    ragEngine: rag,
    chatFn: mockChat,
    docStore,
    sharedPath,
  });

  app = new Hono();

  app.get("/api/generate/types", (c) => c.json({ types: DOC_TYPES }));

  app.post("/api/generate", async (c) => {
    try {
      const body = await c.req.json();
      const result = await generator.generate(body);
      return c.json(result, 201);
    } catch (err: any) {
      const status = err.message.includes("Invalid request") ? 400 : 500;
      return c.json({ error: err.message }, status);
    }
  });

  app.get("/api/generate/history", (c) => {
    const docType = c.req.query("type");
    const docs = docStore.list(docType as any || undefined);
    return c.json(docs);
  });

  app.get("/api/generate/:id", (c) => {
    const id = c.req.param("id");
    const content = docStore.readContent(id);
    if (!content) return c.json({ error: "Document not found" }, 404);
    const record = docStore.getById(id);
    return c.json({ ...record, content });
  });
});

afterEach(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("Generate API", () => {
  it("GET /api/generate/types returns supported types", async () => {
    const res = await app.request("/api/generate/types");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.types).toEqual(DOC_TYPES);
  });

  it("POST /api/generate creates a document", async () => {
    const res = await app.request("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        docType: "gap-analysis",
        organizationContext: "Test manufacturing company",
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.id).toBeTruthy();
    expect(data.docType).toBe("gap-analysis");
    expect(data.content).toContain("Executive Summary");
    expect(data.metadata.status).toBe("draft");
  });

  it("POST /api/generate returns 400 for invalid input", async () => {
    const res = await app.request("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ docType: "invalid" }),
    });

    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain("Invalid request");
  });

  it("GET /api/generate/history returns generated docs", async () => {
    // Generate a document first
    await app.request("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        docType: "gap-analysis",
        organizationContext: "Test company",
      }),
    });

    const res = await app.request("/api/generate/history");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveLength(1);
    expect(data[0].doc_type).toBe("gap-analysis");
  });

  it("GET /api/generate/:id returns document with content", async () => {
    const genRes = await app.request("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        docType: "gap-analysis",
        organizationContext: "Test company",
      }),
    });
    const { id } = await genRes.json();

    const res = await app.request(`/api/generate/${id}`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.content).toContain("Executive Summary");
  });

  it("GET /api/generate/:id returns 404 for unknown id", async () => {
    const res = await app.request("/api/generate/nonexistent-id");
    expect(res.status).toBe(404);
  });
});
