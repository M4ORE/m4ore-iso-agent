import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { SQLiteStore } from "../../src/storage/sqlite-store.js";

describe("Dashboard API Data Flow (Integration)", () => {
  let store: SQLiteStore;

  beforeEach(() => {
    store = new SQLiteStore(":memory:");
  });

  afterEach(() => {
    store.close();
  });

  it("should produce complete dashboard summary after recording data", () => {
    // Record metrics
    store.insertMetric({
      kpi_name: "customer_satisfaction",
      value: 87,
      target: 85,
      unit: "%",
      status: "met",
      timestamp: new Date().toISOString(),
    });
    store.insertMetric({
      kpi_name: "defect_rate",
      value: 3.5,
      target: 2,
      unit: "%",
      status: "not_met",
      timestamp: new Date().toISOString(),
    });

    // Record alert
    store.insertAlert({
      kpi_name: "defect_rate",
      severity: "warning",
      message: "Defect rate above target",
      acknowledged: false,
      timestamp: new Date().toISOString(),
    });

    // Get dashboard
    const summary = store.getDashboardSummary();

    expect(summary.metrics).toHaveLength(2);
    expect(summary.alerts).toHaveLength(1);
    expect(summary.alerts[0].severity).toBe("warning");

    // Verify metric values
    const satisfaction = summary.metrics.find((m) => m.kpi_name === "customer_satisfaction");
    expect(satisfaction?.value).toBe(87);
    expect(satisfaction?.status).toBe("met");

    const defect = summary.metrics.find((m) => m.kpi_name === "defect_rate");
    expect(defect?.value).toBe(3.5);
    expect(defect?.status).toBe("not_met");
  });

  it("should track KPI improvement over time", () => {
    // Simulate improving defect rate over 5 days
    const now = Date.now();
    const values = [5.0, 4.2, 3.5, 2.8, 1.9];

    for (let i = 0; i < values.length; i++) {
      store.insertMetric({
        kpi_name: "defect_rate",
        value: values[i],
        target: 2,
        unit: "%",
        status: values[i] <= 2 ? "met" : "not_met",
        timestamp: new Date(now - (4 - i) * 86400000).toISOString(),
      });
    }

    const trend = store.getMetricTrend("defect_rate", 30);
    expect(trend).toHaveLength(5);

    // Values should be in chronological order
    expect(trend[0].value).toBe(5.0);
    expect(trend[4].value).toBe(1.9);

    // Last value should be "met"
    expect(trend[4].status).toBe("met");
  });

  it("should handle full QMS monitoring cycle", () => {
    // 1. Record initial KPIs
    const kpis = [
      { kpi_name: "customer_satisfaction", value: 87, target: 85, unit: "%" },
      { kpi_name: "on_time_delivery", value: 96, target: 95, unit: "%" },
      { kpi_name: "defect_rate", value: 1.5, target: 2, unit: "%" },
      { kpi_name: "complaint_resolution", value: 5, target: 7, unit: "days" },
      { kpi_name: "capa_effectiveness", value: 92, target: 90, unit: "%" },
      { kpi_name: "training_completion", value: 88, target: 90, unit: "%" },
    ];

    for (const kpi of kpis) {
      const lowerIsBetter = kpi.kpi_name.includes("defect") || kpi.kpi_name.includes("resolution");
      const status = lowerIsBetter
        ? kpi.value <= kpi.target ? "met" : "not_met"
        : kpi.value >= kpi.target ? "met" : "not_met";

      store.insertMetric({
        ...kpi,
        status: status as any,
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Create alert for below-target KPI
    store.insertAlert({
      kpi_name: "training_completion",
      severity: "warning",
      message: "Training completion 88% below target 90%",
      acknowledged: false,
      timestamp: new Date().toISOString(),
    });

    // 3. Get summary
    const summary = store.getDashboardSummary();
    expect(summary.metrics).toHaveLength(6);
    expect(summary.alerts).toHaveLength(1);

    // 4. Verify 5 met, 1 not met
    const met = summary.metrics.filter((m) => m.status === "met");
    const notMet = summary.metrics.filter((m) => m.status === "not_met");
    expect(met.length).toBe(5);
    expect(notMet.length).toBe(1);
    expect(notMet[0].kpi_name).toBe("training_completion");

    // 5. Acknowledge alert
    store.acknowledgeAlert(summary.alerts[0].id!);
    const alertsAfter = store.getActiveAlerts();
    expect(alertsAfter).toHaveLength(0);
  });
});
