import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";
import * as os from "node:os";
import Database from "better-sqlite3";
import { DocStore } from "./doc-store.js";
import type { GenerationResult } from "./types.js";

let db: Database.Database;
let tmpDir: string;
let store: DocStore;

beforeEach(() => {
  db = new Database(":memory:");
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "docstore-test-"));
  store = new DocStore(db, tmpDir);
});

afterEach(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const makeResult = (overrides?: Partial<GenerationResult>): GenerationResult => ({
  id: "test-uuid-001",
  docType: "gap-analysis",
  content: "---\nid: test-uuid-001\n---\n\n## Executive Summary\n\nTest content",
  metadata: {
    clauses: ["4.1", "7.5"],
    generatedAt: "2026-04-02T00:00:00.000Z",
    status: "draft",
    skillUsed: "gap-analysis",
    soulsUsed: ["regulatory-expert"],
  },
  ...overrides,
});

describe("DocStore", () => {
  it("saves document to filesystem", () => {
    const result = makeResult();
    const filePath = store.save(result);

    expect(fs.existsSync(filePath)).toBe(true);
    const content = fs.readFileSync(filePath, "utf-8");
    expect(content).toContain("Executive Summary");
  });

  it("creates subdirectory by doc type", () => {
    store.save(makeResult());
    const dir = path.join(tmpDir, "gap-analysis");
    expect(fs.existsSync(dir)).toBe(true);
  });

  it("indexes document in SQLite", () => {
    store.save(makeResult());
    const record = store.getById("test-uuid-001");

    expect(record).toBeDefined();
    expect(record!.doc_type).toBe("gap-analysis");
    expect(record!.status).toBe("draft");
    expect(record!.clauses).toBe('["4.1","7.5"]');
  });

  it("extracts title from first heading", () => {
    store.save(makeResult());
    const record = store.getById("test-uuid-001");
    expect(record!.title).toBe("Executive Summary");
  });

  it("lists all documents", () => {
    store.save(makeResult({ id: "doc-1" }));
    store.save(makeResult({ id: "doc-2", docType: "procedure" }));

    const all = store.list();
    expect(all).toHaveLength(2);
  });

  it("lists documents filtered by type", () => {
    store.save(makeResult({ id: "doc-1" }));
    store.save(makeResult({ id: "doc-2", docType: "procedure" }));

    const gapOnly = store.list("gap-analysis");
    expect(gapOnly).toHaveLength(1);
    expect(gapOnly[0].doc_type).toBe("gap-analysis");
  });

  it("reads content from filesystem", () => {
    store.save(makeResult());
    const content = store.readContent("test-uuid-001");

    expect(content).toContain("Executive Summary");
  });

  it("returns null for non-existent document", () => {
    const record = store.getById("nonexistent");
    expect(record).toBeUndefined();

    const content = store.readContent("nonexistent");
    expect(content).toBeNull();
  });
});
