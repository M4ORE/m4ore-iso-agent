/**
 * ISO Agent Application — Web Server
 *
 * Serves the dashboard UI and REST API for metrics, alerts, and RAG queries.
 * Uses Hono for lightweight HTTP serving.
 */

import "dotenv/config";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { SQLiteStore } from "./storage/sqlite-store.js";
import { RAGEngine } from "./rag/rag-engine.js";
import { chat } from "./llm/adapter.js";
import { DocGenerator, DOC_TYPES, DocStore } from "./generator/index.js";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Hono();
const store = new SQLiteStore();
const rag = new RAGEngine(path.resolve(__dirname, "../../shared/knowledge"));

// Initialize RAG on startup
rag.initialize().catch((err) => {
  console.error("Failed to initialize RAG engine:", err.message);
});

// Initialize Document Generator
const generatedDir = path.resolve(__dirname, "../data/generated");
const storeDb = (store as any).db as Database.Database;
const docStore = new DocStore(storeDb, generatedDir);
const generator = new DocGenerator({
  ragEngine: rag,
  chatFn: chat,
  docStore,
  sharedPath: path.resolve(__dirname, "../../shared"),
});

// --- API Routes ---

// Dashboard summary
app.get("/api/dashboard", (c) => {
  const summary = store.getDashboardSummary();
  return c.json(summary);
});

// Metrics
app.get("/api/metrics", (c) => {
  const metrics = store.getLatestMetrics();
  return c.json(metrics);
});

app.get("/api/metrics/:kpi/trend", (c) => {
  const kpi = c.req.param("kpi");
  const days = Number(c.req.query("days") || "30");
  const trend = store.getMetricTrend(kpi, days);
  return c.json(trend);
});

app.post("/api/metrics", async (c) => {
  const body = await c.req.json();
  const id = store.insertMetric(body);
  return c.json({ id }, 201);
});

// Alerts
app.get("/api/alerts", (c) => {
  const alerts = store.getActiveAlerts();
  return c.json(alerts);
});

app.post("/api/alerts/:id/acknowledge", (c) => {
  const id = Number(c.req.param("id"));
  store.acknowledgeAlert(id);
  return c.json({ ok: true });
});

// Context Issues
app.get("/api/context/issues", (c) => {
  const type = c.req.query("type");
  const issues = store.getContextIssues(type || undefined);
  return c.json(issues);
});

// Stakeholders
app.get("/api/stakeholders", (c) => {
  const stakeholders = store.getStakeholders();
  return c.json(stakeholders);
});

// RAG Query
app.post("/api/rag/query", async (c) => {
  const { question, layers, topK, clauseFilter } = await c.req.json();
  const results = rag.query(question, { layers, topK, clauseFilter });
  return c.json(results);
});

app.post("/api/rag/ask", async (c) => {
  const { question, layers, clauseFilter } = await c.req.json();
  try {
    const answer = await rag.ask(question, { layers, clauseFilter });
    return c.json({ answer });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// Compliance overview (per-clause breakdown)
app.get("/api/compliance", (c) => {
  const metrics = store.getLatestMetrics();
  const compliance = metrics.find((m) => m.kpi_name === "compliance_score");
  const clauses = [4, 5, 6, 7, 8, 9, 10].map((n) => {
    const m = metrics.find((m) => m.kpi_name === `clause_${n}_score`);
    return { clause: n, score: m?.value ?? null, status: m?.status ?? "unknown" };
  });
  return c.json({
    overall: compliance?.value ?? null,
    clauses,
    lastUpdated: compliance?.timestamp ?? null,
  });
});

// Context timeline
app.get("/api/context/timeline", (c) => {
  const issues = store.getContextIssues();
  const timeline = (issues as any[]).map((i) => ({
    id: i.id,
    type: i.type,
    category: i.category,
    description: i.description,
    impact: i.impact_level,
    status: i.status,
    date: i.created_at,
  }));
  return c.json(timeline);
});

// Seed demo data (for testing dashboard)
app.post("/api/seed-demo", (c) => {
  const now = new Date().toISOString();
  const kpis = [
    { kpi_name: "compliance_score", value: 78, target: 80, unit: "%", status: "at_risk" as const },
    { kpi_name: "customer_satisfaction", value: 87, target: 85, unit: "%", status: "met" as const },
    { kpi_name: "on_time_delivery", value: 96, target: 95, unit: "%", status: "met" as const },
    { kpi_name: "defect_rate", value: 1.8, target: 2, unit: "%", status: "met" as const },
    { kpi_name: "complaint_resolution", value: 5, target: 7, unit: "days", status: "met" as const },
    { kpi_name: "capa_effectiveness", value: 92, target: 90, unit: "%", status: "met" as const },
    { kpi_name: "training_completion", value: 85, target: 90, unit: "%", status: "not_met" as const },
  ];
  for (const kpi of kpis) {
    store.insertMetric({ ...kpi, timestamp: now });
  }
  store.insertAlert({ kpi_name: "training_completion", severity: "warning", message: "Training completion 85% below target 90%", acknowledged: false, timestamp: now });
  store.insertAlert({ kpi_name: "compliance_score", severity: "critical", message: "Compliance score 78% below threshold 80%", acknowledged: false, timestamp: now });

  // Seed context issues
  const db = (store as any).db;
  db.prepare("INSERT INTO context_issues (type, category, description, impact_level) VALUES (?, ?, ?, ?)").run("internal", "resource", "QC department understaffed — 2 positions open", "high");
  db.prepare("INSERT INTO context_issues (type, category, description, impact_level) VALUES (?, ?, ?, ?)").run("internal", "technology", "ERP upgrade planned for Q3 2026", "medium");
  db.prepare("INSERT INTO context_issues (type, category, description, impact_level) VALUES (?, ?, ?, ?)").run("external", "regulatory", "New EU CBAM regulation effective 2026", "high");
  db.prepare("INSERT INTO context_issues (type, category, description, impact_level) VALUES (?, ?, ?, ?)").run("external", "market", "Key competitor obtained ISO certification", "medium");

  // Seed stakeholders
  db.prepare("INSERT INTO stakeholders (name, category, needs, impact, influence) VALUES (?, ?, ?, ?, ?)").run("Enterprise Customers", "customer", '["Quality products","On-time delivery","Technical support"]', "critical", "high");
  db.prepare("INSERT INTO stakeholders (name, category, needs, impact, influence) VALUES (?, ?, ?, ?, ?)").run("Development Team", "employee", '["Clear processes","Career growth","Fair compensation"]', "high", "high");
  db.prepare("INSERT INTO stakeholders (name, category, needs, impact, influence) VALUES (?, ?, ?, ?, ?)").run("Cloud Providers", "supplier", '["Stable orders","Timely payment"]', "medium", "medium");
  db.prepare("INSERT INTO stakeholders (name, category, needs, impact, influence) VALUES (?, ?, ?, ?, ?)").run("Regulatory Authority", "regulator", '["Compliance","Data protection"]', "high", "high");

  return c.json({ ok: true, message: "Demo data seeded" });
});

// RAG status
app.get("/api/rag/status", (c) => {
  return c.json({
    initialized: rag.isInitialized(),
    loadedLayers: rag.getLoadedLayers(),
  });
});

// Health check
app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    version: "0.1.0",
    rag: rag.isInitialized(),
    timestamp: new Date().toISOString(),
  });
});

// --- Document Generator API ---

// List supported document types
app.get("/api/generate/types", (c) => {
  return c.json({ types: DOC_TYPES });
});

// Generate a document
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

// List generated documents
app.get("/api/generate/history", (c) => {
  const docType = c.req.query("type");
  const docs = docStore.list(docType as any || undefined);
  return c.json(docs);
});

// Get a specific generated document
app.get("/api/generate/:id", (c) => {
  const id = c.req.param("id");
  const content = docStore.readContent(id);
  if (!content) {
    return c.json({ error: "Document not found" }, 404);
  }
  const record = docStore.getById(id);
  return c.json({ ...record, content });
});

// --- Static Dashboard ---
app.use("/*", serveStatic({ root: path.resolve(__dirname, "dashboard/public") }));

// --- Start Server ---
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "localhost";

console.log(`ISO Agent App starting on http://${host}:${port}`);
console.log(`  Dashboard: http://${host}:${port}/`);
console.log(`  API:       http://${host}:${port}/api/health`);
console.log(`  LLM:      ${process.env.LLM_BASE_URL || "http://localhost:11434/v1"} (${process.env.LLM_MODEL || "qwen3:8b"})`);

serve({ fetch: app.fetch, port, hostname: host });
