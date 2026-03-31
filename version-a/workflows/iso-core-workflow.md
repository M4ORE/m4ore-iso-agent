# ISO Core Workflow (自主監督系統)

> For setting up and running the 24/7 autonomous QMS monitoring system.
> ISO Core = Virtual Document Management Center + Virtual QMR.

## Prerequisites

1. Fill in `user.md` with full QMS configuration (see `shared/user-examples/iso-core-setup.md`)
2. QMS must be established (documents, procedures, records exist)
3. Quality objectives and KPI targets defined in user.md
4. Alert thresholds configured

## Setup (One-time)

### Step 1: Initialize Context Baseline

**Load:** iso-core soul
**Skill:** context-monitor

```
First-time context baseline:
1. Upload organizational context documents (SWOT, strategic plan)
2. Agent builds internal issues baseline
3. Agent builds external issues baseline
4. Store baseline for future comparison
```

**Human checkpoint:** Confirm baseline is accurate.

### Step 2: Initialize Stakeholder Register

**Skill:** stakeholder-tracker

```
Build initial stakeholder register:
1. Extract from user.md Section 5
2. Classify by category and impact/influence
3. Define monitoring sources and review frequency
4. Generate initial influence/impact matrix
```

**Human checkpoint:** Confirm stakeholder classifications.

### Step 3: Initialize KPI Baseline

**Skill:** metrics-calculator

```
First KPI calculation:
1. Define KPIs from soul.md quality objectives
2. Collect initial values from available data
3. Store in SQLite as baseline
4. Verify alert thresholds
```

**Human checkpoint:** Confirm KPI definitions and thresholds.

## Continuous Operation

### Daily Monitoring

```
Automated cycle (runs continuously):

Every 5 minutes:
  -> metrics-calculator: Check document currency, open NCs, overdue CAPAs
  -> If threshold violated: Generate alert

On file change (file watcher):
  -> document-review: Auto-check changed document for compliance
  -> If non-compliant: Flag for review
```

### Weekly Tasks

```
Every week:
  -> context-monitor: Scan internal file changes
  -> Compare against context baseline
  -> Generate weekly issue summary
  -> Update dashboard
```

### Monthly Tasks

```
Every month:
  -> context-monitor: Full context review
     - Prompt user to upload external info package
     - Generate Context Review Report
  -> stakeholder-tracker: Check for stakeholder changes
  -> metrics-calculator: Generate monthly KPI trend report
  -> Output: Monthly QMS Health Report
```

### Quarterly Tasks

```
Every quarter:
  -> management-review: Compile management review input
     - Collect all KPIs, audit results, CAPA status
     - Compile context changes and stakeholder updates
     - Generate Management Review Input Report
  -> stakeholder-tracker: Full stakeholder review
  -> risk-assessment: Risk register review trigger
```

## Dashboard Views (Version B)

When running with Version B (pi-mono), ISO Core feeds 6 dashboard views:

1. **Overview** — Compliance gauge, health score, risk heatmap, alerts
2. **Context** — Issue timeline, stakeholder matrix, SWOT radar
3. **Risk** — KPI trends, risk register, achievement rates
4. **Document** — Status pie chart, version timeline, evidence coverage
5. **Audit** — Audit progress, NC cards, readiness score
6. **Alerts** — Real-time notification center

## Escalation Rules

```yaml
escalation:
  info: Log to dashboard only
  warning: Dashboard badge + console log
  critical: Dashboard + desktop notification + flag for immediate review

  human_required:
    - New stakeholder classification
    - Context issue significance determination
    - Risk level changes
    - NC severity classification
    - Any document status change (draft -> effective)
```

## Outputs

| Output | Frequency | Auto-generated |
|--------|-----------|---------------|
| Dashboard data | Real-time | Yes |
| Alert notifications | Event-driven | Yes |
| Weekly issue summary | Weekly | Yes |
| Monthly QMS Health Report | Monthly | Yes |
| Context Review Report | Monthly | Yes |
| KPI Trend Report | Monthly | Yes |
| Management Review Input | Quarterly | Yes |
| Stakeholder Matrix | Quarterly | Yes |
