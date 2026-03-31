import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { SQLiteStore } from "./sqlite-store.js";

describe("SQLiteStore", () => {
  let store: SQLiteStore;

  beforeEach(() => {
    // Use in-memory database for tests
    store = new SQLiteStore(":memory:");
  });

  afterEach(() => {
    store.close();
  });

  describe("Metrics", () => {
    it("should insert and retrieve metrics", () => {
      store.insertMetric({
        kpi_name: "customer_satisfaction",
        value: 87,
        target: 85,
        unit: "%",
        status: "met",
        timestamp: "2026-04-01T10:00:00Z",
      });

      const metrics = store.getLatestMetrics();
      expect(metrics).toHaveLength(1);
      expect(metrics[0].kpi_name).toBe("customer_satisfaction");
      expect(metrics[0].value).toBe(87);
    });

    it("should return only latest metric per KPI", () => {
      store.insertMetric({
        kpi_name: "defect_rate",
        value: 3.5,
        target: 2,
        unit: "%",
        status: "not_met",
        timestamp: "2026-03-01T10:00:00Z",
      });
      store.insertMetric({
        kpi_name: "defect_rate",
        value: 1.8,
        target: 2,
        unit: "%",
        status: "met",
        timestamp: "2026-04-01T10:00:00Z",
      });

      const metrics = store.getLatestMetrics();
      const defect = metrics.find((m) => m.kpi_name === "defect_rate");
      expect(defect?.value).toBe(1.8);
      expect(defect?.status).toBe("met");
    });

    it("should get metric trend", () => {
      for (let i = 0; i < 5; i++) {
        store.insertMetric({
          kpi_name: "otd_rate",
          value: 90 + i,
          target: 95,
          unit: "%",
          status: i >= 3 ? "met" : "not_met",
          timestamp: new Date(Date.now() - (5 - i) * 86400000).toISOString(),
        });
      }

      const trend = store.getMetricTrend("otd_rate", 30);
      expect(trend.length).toBe(5);
      expect(trend[0].value).toBeLessThan(trend[4].value);
    });
  });

  describe("Alerts", () => {
    it("should insert and retrieve alerts", () => {
      store.insertAlert({
        kpi_name: "compliance_score",
        severity: "critical",
        message: "Score dropped below 80%",
        acknowledged: false,
        timestamp: new Date().toISOString(),
      });

      const alerts = store.getActiveAlerts();
      expect(alerts).toHaveLength(1);
      expect(alerts[0].severity).toBe("critical");
    });

    it("should acknowledge alerts", () => {
      const id = store.insertAlert({
        kpi_name: "overdue_docs",
        severity: "warning",
        message: "3 documents overdue",
        acknowledged: false,
        timestamp: new Date().toISOString(),
      });

      store.acknowledgeAlert(id);
      const alerts = store.getActiveAlerts();
      expect(alerts).toHaveLength(0);
    });

    it("should sort alerts by severity", () => {
      store.insertAlert({ kpi_name: "a", severity: "info", message: "Info", acknowledged: false, timestamp: new Date().toISOString() });
      store.insertAlert({ kpi_name: "b", severity: "critical", message: "Critical", acknowledged: false, timestamp: new Date().toISOString() });
      store.insertAlert({ kpi_name: "c", severity: "warning", message: "Warning", acknowledged: false, timestamp: new Date().toISOString() });

      const alerts = store.getActiveAlerts();
      expect(alerts[0].severity).toBe("critical");
      expect(alerts[1].severity).toBe("warning");
      expect(alerts[2].severity).toBe("info");
    });
  });

  describe("Dashboard Summary", () => {
    it("should return summary with all sections", () => {
      const summary = store.getDashboardSummary();
      expect(summary).toHaveProperty("metrics");
      expect(summary).toHaveProperty("alerts");
      expect(summary).toHaveProperty("issueCount");
      expect(summary).toHaveProperty("stakeholderCount");
      expect(summary.issueCount).toHaveProperty("internal");
      expect(summary.issueCount).toHaveProperty("external");
    });
  });
});
