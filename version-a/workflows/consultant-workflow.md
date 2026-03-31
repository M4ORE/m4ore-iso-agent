# Consultant / Trainer Workflow

> For ISO consultants coaching organizations through QMS implementation.

## Prerequisites

1. Fill in `user.md` with client's organization info and industry context
2. Ensure `shared/knowledge/industry/{pack}/` matches client's industry

## Workflow Steps

### Step 1: Client Onboarding

**Load:** supervisor soul + regulatory-expert soul
**Action:** Review client's user.md

```
Review the user.md and summarize:
- Current QMS maturity level
- Key industry-specific requirements
- Certification timeline and constraints
```

### Step 2: Gap Analysis

**Skill:** gap-analysis
**Input:** Client's existing documents + user.md
**Output:** Gap Analysis Report + Roadmap

```
Execute gap-analysis skill:
1. Assess each ISO 9001 clause (4-10) against client's current state
2. Score: Compliant / Partial / Non-compliant per sub-clause
3. Identify missing procedures, controls, and evidence
4. Prioritize gaps by risk level
5. Generate 12-month implementation roadmap
```

**Human checkpoint:** Review gap report with client before proceeding.

### Step 3: Risk Assessment

**Skill:** risk-assessment
**Input:** Client's processes + gap analysis findings

```
Execute risk-assessment skill:
1. Identify risks per process (using gap analysis as input)
2. Apply frequency × severity matrix
3. Generate risk register with mitigation recommendations
4. Map risks to ISO 6.1 requirements
```

### Step 4: Training Plan

**Skill:** training-plan
**Input:** Gap analysis + client's personnel structure

```
Execute training-plan skill:
1. Identify training needs from gap analysis
2. Plan ISO 9001 awareness training for all staff
3. Plan internal auditor training
4. Plan process-specific training per department
5. Generate annual training calendar
```

### Step 5: Pre-Certification Audit Simulation

**Skill:** internal-audit + audit-checklist
**Input:** Completed QMS documents

```
Execute internal-audit skill (simulation mode):
1. Generate audit plan covering all clauses
2. Generate clause-by-clause checklist
3. Simulate audit findings
4. Produce pre-audit report with expected NCs
5. Recommend corrective actions before certification
```

**Human checkpoint:** Review with client, agree on remediation plan.

### Step 6: Deliverables Summary

Compile all outputs:
- [ ] Gap Analysis Report
- [ ] Implementation Roadmap (12 months)
- [ ] Risk Register
- [ ] Training Plan + Calendar
- [ ] Pre-Certification Audit Report
- [ ] Recommended procedures list (prioritized)
