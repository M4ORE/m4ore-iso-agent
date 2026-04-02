/**
 * Stores generated documents to filesystem and indexes them in SQLite.
 * Documents are saved as markdown files with YAML frontmatter.
 */

import * as fs from "node:fs";
import * as path from "node:path";
import Database from "better-sqlite3";
import type { DocType, GenerationResult } from "./types.js";

export interface DocRecord {
  id: string;
  doc_type: string;
  title: string;
  clauses: string;
  file_path: string;
  status: string;
  created_at: string;
}

export class DocStore {
  private db: Database.Database;
  private outputDir: string;

  constructor(db: Database.Database, outputDir: string) {
    this.db = db;
    this.outputDir = outputDir;
    this.init();
  }

  private init(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS generated_documents (
        id TEXT PRIMARY KEY,
        doc_type TEXT NOT NULL,
        title TEXT NOT NULL DEFAULT '',
        clauses TEXT NOT NULL DEFAULT '[]',
        file_path TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft',
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_gen_docs_type ON generated_documents(doc_type);
      CREATE INDEX IF NOT EXISTS idx_gen_docs_status ON generated_documents(status);
    `);
  }

  /**
   * Save a generated document to filesystem and index in SQLite.
   */
  save(result: GenerationResult): string {
    const dir = path.join(this.outputDir, result.docType);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const fileName = `${result.id}.md`;
    const filePath = path.join(dir, fileName);
    fs.writeFileSync(filePath, result.content, "utf-8");

    // Extract a title from the first heading in the content
    const title = extractTitle(result.content, result.docType);

    this.db.prepare(
      `INSERT INTO generated_documents (id, doc_type, title, clauses, file_path, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      result.id,
      result.docType,
      title,
      JSON.stringify(result.metadata.clauses),
      filePath,
      result.metadata.status,
      result.metadata.generatedAt,
    );

    return filePath;
  }

  /**
   * Get a document record by ID.
   */
  getById(id: string): DocRecord | undefined {
    return this.db
      .prepare("SELECT * FROM generated_documents WHERE id = ?")
      .get(id) as DocRecord | undefined;
  }

  /**
   * List documents, optionally filtered by type.
   */
  list(docType?: DocType): DocRecord[] {
    if (docType) {
      return this.db
        .prepare("SELECT * FROM generated_documents WHERE doc_type = ? ORDER BY created_at DESC")
        .all(docType) as DocRecord[];
    }
    return this.db
      .prepare("SELECT * FROM generated_documents ORDER BY created_at DESC")
      .all() as DocRecord[];
  }

  /**
   * Read the content of a generated document from filesystem.
   */
  readContent(id: string): string | null {
    const record = this.getById(id);
    if (!record) return null;
    if (!fs.existsSync(record.file_path)) return null;
    return fs.readFileSync(record.file_path, "utf-8");
  }
}

function extractTitle(content: string, fallback: string): string {
  // Skip YAML frontmatter, then find first heading
  const lines = content.split("\n");
  let inFrontmatter = false;

  for (const line of lines) {
    if (line.trim() === "---") {
      inFrontmatter = !inFrontmatter;
      continue;
    }
    if (inFrontmatter) continue;

    const heading = line.match(/^#{1,3}\s+(.+)/);
    if (heading) return heading[1].trim();
  }

  return fallback;
}
