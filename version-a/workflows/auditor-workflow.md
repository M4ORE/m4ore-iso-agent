# Internal Auditor Workflow (內部稽核員)

> For conducting internal audits per ISO 9001:2015 Clause 9.2.

## Prerequisites

1. Fill in `user.md` with audit scope, departments, and previous audit results
2. Ensure auditor independence (cannot audit own work area)
3. Have access to QMS documents and records for the audited area

## Workflow Steps

### Step 1: Audit Planning

**Load:** auditor soul
**Skill:** internal-audit

```
Generate audit plan:
1. Define audit scope (departments, processes, clauses)
2. Set audit schedule (dates, times, interviewees)
3. Assign audit team (verify independence)
4. Identify focus areas (risk-based, previous findings)
5. Produce formal audit plan document
```

**Human checkpoint:** Management approves audit plan.

### Step 2: Checklist Generation

**Skill:** audit-checklist

```
For each audited area:
1. Map applicable procedures to ISO clauses
2. Generate clause-by-clause checklist questions
3. Include expected evidence for each item
4. Add compliance criteria
5. Reference previous findings (if any)
```

### Step 3: Evidence Collection

**Load:** evidence-collector soul
**Skill:** evidence-collector

```
Before or during audit:
1. Define evidence sources (folders, systems)
2. Scan and collect available evidence
3. Map evidence to audit checklist items
4. Identify missing evidence (pre-audit gap check)
```

### Step 4: Conduct Audit

**Manual step — Agent supports but does not replace the auditor**

```
During audit interviews and observation:
- Use checklist as guide
- Record findings per item (conformity/NC/observation)
- Collect additional evidence as needed
- Note interviewee responses
```

### Step 5: Finding Classification

**Skill:** corrective-action (for NCs found)

```
For each non-conformity:
1. Classify severity: Major NC / Minor NC / Observation / Opportunity
2. Reference specific ISO clause and procedure
3. Describe the finding with evidence
4. Initiate CAPA for Major and Minor NCs
```

### Step 6: Audit Report

```
Compile audit report:
1. Executive summary (scope, dates, team, overall assessment)
2. Findings list (NCs, observations, positive findings)
3. Evidence references
4. CAPA tracking table
5. Recommendations
6. Next audit schedule suggestion
```

**Human checkpoint:** Lead auditor reviews and signs report.

### Step 7: Follow-up

**Skill:** corrective-action (tracking)

```
Track CAPA closure:
1. Monitor corrective action implementation
2. Verify effectiveness at due date
3. Close NC when verified effective
4. Report status for management review
```
