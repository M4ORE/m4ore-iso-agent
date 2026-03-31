/**
 * SQLite storage for metrics, audit trails, and configuration.
 * Uses better-sqlite3 for synchronous, zero-config local storage.
 */

import Database from "better-sqlite3";
import * as path from "node:path";
import * as fs from "node:fs";

export interface MetricRecord {
  id?: number;
  kpi_name: string;
  value: number;
  target: number;
  unit: string;
  status: "met" | "at_risk" | "not_met";
  timestamp: string;
}

export interface AlertRecord {
  id?: number;
  kpi_name: string;
  severity: "info" | "warning" | "critical";
  message: string;
  acknowledged: boolean;
  timestamp: string;
}

export class SQLiteStore {
  private db: Database.Database;

  constructor(dbPath?: string) {
    const resolvedPath = dbPath || process.env.SQLITE_PATH || "./data/db/metrics.sqlite";
    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(resolvedPath);
    this.db.pragma("journal_mode = WAL");
    this.init();
  }

  private init(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS metrics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kpi_name TEXT NOT NULL,
        value REAL NOT NULL,
        target REAL NOT NULL,
        unit TEXT NOT NULL DEFAULT '%',
        status TEXT NOT NULL DEFAULT 'met',
        timestamp TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kpi_name TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'info',
        message TEXT NOT NULL,
        acknowledged INTEGER NOT NULL DEFAULT 0,
        timestamp TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS context_issues (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT NOT NULL,
        impact_level TEXT NOT NULL DEFAULT 'medium',
        status TEXT NOT NULL DEFAULT 'active',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE IF NOT EXISTS stakeholders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        needs TEXT NOT NULL DEFAULT '[]',
        impact TEXT NOT NULL DEFAULT 'medium',
        influence TEXT NOT NULL DEFAULT 'medium',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE INDEX IF NOT EXISTS idx_metrics_kpi ON metrics(kpi_name, timestamp);
      CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity, acknowledged);
      CREATE INDEX IF NOT EXISTS idx_issues_status ON context_issues(status);
    `);
  }

  // Metrics
  insertMetric(record: Omit<MetricRecord, "id">): number {
    const stmt = this.db.prepare(
      `INSERT INTO metrics (kpi_name, value, target, unit, status, timestamp)
       VALUES (@kpi_name, @value, @target, @unit, @status, @timestamp)`
    );
    const result = stmt.run(record);
    return result.lastInsertRowid as number;
  }

  getLatestMetrics(): MetricRecord[] {
    return this.db
      .prepare(
        `SELECT m.* FROM metrics m
         INNER JOIN (
           SELECT kpi_name, MAX(timestamp) as max_ts
           FROM metrics GROUP BY kpi_name
         ) latest ON m.kpi_name = latest.kpi_name AND m.timestamp = latest.max_ts`
      )
      .all() as MetricRecord[];
  }

  getMetricTrend(kpiName: string, days: number): MetricRecord[] {
    return this.db
      .prepare(
        `SELECT * FROM metrics
         WHERE kpi_name = ? AND timestamp >= datetime('now', ?)
         ORDER BY timestamp ASC`
      )
      .all(kpiName, `-${days} days`) as MetricRecord[];
  }

  // Alerts
  insertAlert(record: Omit<AlertRecord, "id">): number {
    const stmt = this.db.prepare(
      `INSERT INTO alerts (kpi_name, severity, message, acknowledged, timestamp)
       VALUES (@kpi_name, @severity, @message, @acknowledged, @timestamp)`
    );
    const result = stmt.run({ ...record, acknowledged: record.acknowledged ? 1 : 0 });
    return result.lastInsertRowid as number;
  }

  getActiveAlerts(): AlertRecord[] {
    return this.db
      .prepare(
        `SELECT * FROM alerts WHERE acknowledged = 0
         ORDER BY CASE severity WHEN 'critical' THEN 0 WHEN 'warning' THEN 1 ELSE 2 END,
         timestamp DESC`
      )
      .all() as AlertRecord[];
  }

  acknowledgeAlert(id: number): void {
    this.db.prepare("UPDATE alerts SET acknowledged = 1 WHERE id = ?").run(id);
  }

  // Context Issues
  getContextIssues(type?: string): any[] {
    if (type) {
      return this.db
        .prepare("SELECT * FROM context_issues WHERE type = ? ORDER BY updated_at DESC")
        .all(type);
    }
    return this.db
      .prepare("SELECT * FROM context_issues ORDER BY type, updated_at DESC")
      .all();
  }

  // Stakeholders
  getStakeholders(): any[] {
    return this.db.prepare("SELECT * FROM stakeholders ORDER BY impact DESC").all();
  }

  // Dashboard summary
  getDashboardSummary(): {
    metrics: MetricRecord[];
    alerts: AlertRecord[];
    issueCount: { internal: number; external: number };
    stakeholderCount: number;
  } {
    const metrics = this.getLatestMetrics();
    const alerts = this.getActiveAlerts();

    const internal = this.db
      .prepare("SELECT COUNT(*) as count FROM context_issues WHERE type = 'internal' AND status = 'active'")
      .get() as any;
    const external = this.db
      .prepare("SELECT COUNT(*) as count FROM context_issues WHERE type = 'external' AND status = 'active'")
      .get() as any;
    const stakeholders = this.db
      .prepare("SELECT COUNT(*) as count FROM stakeholders")
      .get() as any;

    return {
      metrics,
      alerts,
      issueCount: {
        internal: internal?.count || 0,
        external: external?.count || 0,
      },
      stakeholderCount: stakeholders?.count || 0,
    };
  }

  close(): void {
    this.db.close();
  }
}
