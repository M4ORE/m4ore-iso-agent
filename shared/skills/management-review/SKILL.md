---
name: "management-review"
description: "Compile management review input and record output per ISO 9001:2015 clause 9.3"
version: "1.0"
iso_clauses: ["9.3"]
triggers:
  - "Management review"
  - "管理審查"
  - "Management review input"
  - "MR preparation"
input: "KPI data, audit results, customer feedback, CAPA status, context changes, risk register"
output: "Management Review Input Report + Output Record template"
souls: ["performance-monitor", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Management Review（管理審查）

## Trigger

- Quarterly/annual management review preparation
- Management requests review compilation
- Keywords: 「管理審查」、「management review」

## Prerequisites

- Load soul.md (core principles, quality objectives)
- Load user.md (organizational context)
- Load QP-05 (management review procedure)
- Load QF-05-001 schema (management review form)
- Collect all input data sources (see below)

## Steps

### 1. PLAN

1. Identify required inputs per ISO 9001:2015 9.3.2:
   - a) Status of actions from previous management reviews
   - b) Changes in external/internal issues (from context-monitor)
   - c) QMS performance and effectiveness:
     - Customer satisfaction and feedback (QP-11, QF-11-001/002)
     - Quality objectives achievement (from soul.md targets)
     - Process performance and product conformity (KPIs)
     - Nonconformities and corrective actions (CAPA status)
     - Monitoring and measurement results (QP-18)
     - Audit results (internal audit reports from QP-17)
     - Supplier performance (QP-10)
   - d) Adequacy of resources
   - e) Effectiveness of risk/opportunity actions (from risk register)
   - f) Opportunities for improvement

2. Check data availability:
   - Which data is available?
   - Which data is missing? (flag for user)
   - Date range for this review period

3. Produce data collection plan

### 2. REVIEW ← Human checkpoint

- Present data availability to user:
  - Confirm review period
  - Confirm which data sources to include
  - Identify any missing data that user needs to provide
- Adjust based on feedback

### 3. EXECUTE

1. Compile Management Review Input Report:

   ```markdown
   ## Management Review Input Report
   ### Period: {date range}
   ### Prepared by: ISO AI Agent (draft)

   #### 1. Previous Review Actions Status
   | Action | Owner | Due Date | Status |
   |--------|-------|----------|--------|
   | ... | ... | ... | Completed/In Progress/Overdue |

   #### 2. Context Changes (Clause 4)
   - Internal: {summary from context-monitor}
   - External: {summary from context-monitor}
   - Stakeholder changes: {summary from stakeholder-tracker}

   #### 3. QMS Performance
   | KPI | Target | Actual | Status |
   |-----|--------|--------|--------|
   | Customer satisfaction | ≥85% | XX% | Met/Not Met |
   | On-time delivery | ≥95% | XX% | Met/Not Met |
   | Defect rate | ≤2% | XX% | Met/Not Met |
   | Complaint resolution | ≤7 days | XX days | Met/Not Met |
   | CAPA effectiveness | ≥90% | XX% | Met/Not Met |
   | Training completion | ≥90% | XX% | Met/Not Met |

   #### 4. Audit Results Summary
   - Audits conducted: N
   - Non-conformities found: N (Major: X, Minor: Y)
   - Open NCs: N
   - CAPA status: X completed, Y in progress

   #### 5. Customer Feedback
   - Complaints received: N
   - Satisfaction trend: improving/stable/declining
   - Key themes: ...

   #### 6. Risk & Opportunity Status
   - High risks: N (mitigated: X, open: Y)
   - New opportunities: N
   - Risk score trend: ...

   #### 7. Resource Adequacy
   - Personnel: adequate/needs attention
   - Infrastructure: adequate/needs attention
   - Training: adequate/needs attention

   #### 8. Improvement Opportunities
   1. ...
   2. ...
   ```

2. Prepare Management Review Output template:
   ```markdown
   ## Management Review Output (to be completed during review meeting)
   ### Decisions and Actions per ISO 9001:2015 9.3.3:
   - a) Improvement opportunities: ___
   - b) QMS changes needed: ___
   - c) Resource needs: ___
   ### Action Items:
   | Action | Owner | Due Date | Priority |
   |--------|-------|----------|----------|
   | ... | ... | ... | ... |
   ```

3. Output all as draft

## Constraints

- Agent compiles data but cannot make management decisions
- Output record must be completed by management during actual review meeting
- All data is as-of compilation date — may need updates
- Previous review actions require human verification of status
- All outputs are draft
