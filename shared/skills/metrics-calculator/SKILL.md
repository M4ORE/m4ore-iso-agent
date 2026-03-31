---
name: "metrics-calculator"
description: "Calculate quality KPIs and generate trend data per ISO 9001:2015 clause 9.1"
version: "1.0"
iso_clauses: ["9.1"]
triggers:
  - "Calculate metrics"
  - "計算指標"
  - "KPI update"
  - "Dashboard refresh"
input: "Raw data sources (documents, records, database), quality objectives from soul.md"
output: "KPI JSON + trend data + threshold violation alerts"
souls: ["performance-monitor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Metrics Calculator（指標計算）

## Trigger

- Scheduled execution (every 5 minutes in ISO Core mode)
- Manual request for KPI update
- Dashboard refresh
- Management review preparation
- Keywords: 「計算指標」、「KPI」、「metrics」

## Prerequisites

- Load soul.md (quality objectives and target values)
- Load user.md (KPI thresholds, alert configuration)
- Access to data sources (SQLite database, QMS records)
- Previous metric values (for trend calculation)

## Steps

### 1. PLAN

1. Define KPI set from soul.md quality objectives:
   | KPI | Metric | Target | Frequency |
   |-----|--------|--------|-----------|
   | Customer satisfaction | Survey score | ≥ 85% | Annual |
   | On-time delivery | OTD rate | ≥ 95% | Monthly |
   | Internal defect rate | Defect ratio | ≤ 2% | Monthly |
   | Complaint resolution | Days to close | ≤ 7 days | Per case |
   | CAPA effectiveness | Closure rate | ≥ 90% | Quarterly |
   | Training completion | Plan completion | ≥ 90% | Annual |

2. Define derived metrics:
   - Overall compliance score (from gap-analysis or document-review)
   - Open NC count
   - Overdue CAPA count
   - Document currency rate (% within review date)
   - Audit findings trend
   - Risk score trend

3. Identify data sources for each KPI

### 2. REVIEW ← Human checkpoint (first-time setup only)

- Confirm KPI definitions and targets
- Confirm data source mappings
- Confirm alert thresholds
- Subsequent scheduled runs skip REVIEW (pre-approved)

### 3. EXECUTE

1. Collect current values:
   - Query SQLite for stored records
   - Scan QMS folders for document status
   - Count open NCs, CAPAs, overdue items
   - Calculate rates and percentages

2. Compare against targets:
   - For each KPI: current vs target
   - Status: Met / At Risk / Not Met
   - Direction: Improving / Stable / Declining

3. Calculate trends:
   - 7-day trend (short-term)
   - 30-day trend (medium-term)
   - 90-day trend (long-term)
   - Moving average where applicable

4. Check thresholds and generate alerts:
   ```yaml
   alerts:
     - kpi: "compliance_score"
       current: 78
       target: 80
       severity: critical
       message: "Compliance score below threshold"
     - kpi: "overdue_documents"
       current: 3
       target: 0
       severity: warning
       message: "3 documents past review date"
   ```

5. Output KPI JSON:
   ```json
   {
     "timestamp": "2026-04-01T10:00:00Z",
     "kpis": {
       "customer_satisfaction": {
         "current": 87,
         "target": 85,
         "unit": "%",
         "status": "met",
         "trend_7d": "stable",
         "trend_30d": "improving"
       },
       "on_time_delivery": { ... },
       "defect_rate": { ... },
       ...
     },
     "derived": {
       "compliance_score": { ... },
       "open_nc_count": { ... },
       ...
     },
     "alerts": [ ... ],
     "trends": {
       "7d": { ... },
       "30d": { ... },
       "90d": { ... }
     }
   }
   ```

6. Store in SQLite for historical tracking
7. Feed to dashboard-server for visualization

## Constraints

- KPI calculation is automated; interpretation is human's responsibility
- Data quality depends on what's recorded in the system
- Cannot access external systems (ERP, CRM) in edge mode — relies on exported data
- Alert thresholds configurable in user.md
- First-time KPI definitions require human review; subsequent calculations are pre-approved
