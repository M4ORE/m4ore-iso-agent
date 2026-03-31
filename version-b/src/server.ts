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

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = new Hono();
const store = new SQLiteStore();
const rag = new RAGEngine(path.resolve(__dirname, "../../shared/knowledge"));

// Initialize RAG on startup
rag.initialize().catch((err) => {
  console.error("Failed to initialize RAG engine:", err.message);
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

// --- Static Dashboard ---
app.use("/*", serveStatic({ root: path.resolve(__dirname, "dashboard/public") }));

// --- Start Server ---
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "localhost";

console.log(`ISO Agent App starting on http://${host}:${port}`);
console.log(`  Dashboard: http://${host}:${port}/`);
console.log(`  API:       http://${host}:${port}/api/health`);
console.log(`  LLM:      ${process.env.LLM_PROVIDER || "ollama"}`);

serve({ fetch: app.fetch, port, hostname: host });
