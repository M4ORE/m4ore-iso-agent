---
name: "risk-assessment"
description: "Conduct risk and opportunity assessment per ISO 9001:2015 clause 6.1"
version: "1.0"
iso_clauses: ["6.1"]
triggers:
  - "Risk assessment"
  - "風險評鑑"
  - "risk analysis"
  - "風險分析"
input: "Process description, historical data, existing risk register, QP-08 procedure"
output: "Risk register draft + risk matrix + mitigation recommendations"
souls: ["risk-analyst", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Risk Assessment（風險評鑑）

## Trigger

- User requests risk assessment
- New process or change requires risk analysis
- Management review requires risk update
- Keywords: 「風險評鑑」、「risk assessment」、「風險分析」

## Prerequisites

- Load soul.md (core principles)
- Load QP-08 (risk and opportunity management procedure)
- Load risk register schema
- Load existing risk register (if any)
- Load relevant process context

## Steps

### 1. PLAN

1. Confirm assessment scope:
   - Applicable processes/departments/projects
   - Assessment type (new / periodic review / change-triggered)
   - Related ISO 9001:2015 clauses (primarily 6.1)
2. Confirm risk assessment methodology per QP-08:
   - Identification methods (brainstorming, process analysis, historical data)
   - Evaluation criteria (frequency × severity matrix)
   - Risk level classification standards
3. Collect relevant information:
   - Past non-conformity reports
   - Customer complaint records
   - Audit findings
   - Process performance data
4. Produce risk assessment plan draft

### 2. REVIEW ← Human checkpoint

- Submit risk assessment plan to user/process owner for review
- Wait for human confirmation:
  - Is the scope appropriate?
  - Is risk identification complete?
  - Are evaluation criteria reasonable?
- Adjust plan based on feedback

### 3. EXECUTE

1. Execute risk assessment per approved plan:
   - Identify potential risks and opportunities
   - Analyze frequency and severity for each risk
   - Calculate risk level (risk value = frequency × severity)
   - Rank by risk level
2. Propose mitigation measures per risk:
   - High risk: Immediate action required, propose specific action plan
   - Medium risk: Monitor and plan improvement
   - Low risk: Accept and continue monitoring
3. Generate risk register draft per schema
4. Identify opportunity items and propose actions
5. Output complete risk assessment report (draft):
   - Risk register
   - Risk matrix (visual description)
   - Mitigation recommendations
   - Monitoring plan recommendations

## Constraints

- Agent cannot self-approve risk assessment results
- All outputs default to draft status
- Human review required before taking effect
- Final risk level determination is by humans
- Mitigation measures are recommendations only, confirmed by responsible personnel
- Risk assessment results must be included in management review input (ISO 9001:2015 9.3)
