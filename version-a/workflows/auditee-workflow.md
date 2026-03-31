# Auditee Workflow (受輔導單位)

> For organizations implementing ISO 9001 and building their QMS.

## Prerequisites

1. Fill in `user.md` with your organization info, existing documents, and certification timeline
2. Have existing QMS documents ready for upload/review

## Workflow Steps

### Step 1: Document Review & Classification

**Load:** document-controller soul + document-analyzer soul
**Skill:** document-review

```
Upload existing QMS documents.
Agent will:
1. Parse and classify each document (procedure/form/record/policy)
2. Map to ISO 9001 clauses
3. Identify format issues and missing sections
4. Produce review report with findings by severity
```

**Human checkpoint:** Review findings, agree on priority fixes.

### Step 2: Document Control Setup

**Skill:** document-control

```
Establish document management system:
1. Define document numbering convention (QP-xx, QF-xx-xxx, QR-xx-xxx)
2. Set up version control workflow
3. Define approval routing
4. Create document master list
```

### Step 3: Risk Assessment

**Skill:** risk-assessment

```
For each key process:
1. Identify risks using 5-Why or Fishbone method
2. Rate frequency × severity
3. Build risk register
4. Propose mitigation actions
```

**Human checkpoint:** Confirm risk levels and owners.

### Step 4: Address Non-Conformities

**Skill:** corrective-action

```
For any identified gaps or issues:
1. Document the non-conformity
2. Perform root cause analysis (5-Why, Fishbone/6M)
3. Propose corrective actions
4. Set timeline and verification method
```

### Step 5: Prepare for Certification

**Skill:** gap-analysis (periodic re-run)

```
Periodically re-run gap analysis to track improvement:
1. Check progress on previous gaps
2. Identify remaining issues
3. Assess certification readiness
4. Produce updated roadmap
```

### Step 6: Deliverables Tracking

- [ ] Quality Manual complete
- [ ] All required procedures documented
- [ ] Forms and templates ready
- [ ] Risk register complete
- [ ] First internal audit conducted
- [ ] Management review held
- [ ] All major NCs closed
- [ ] Certification body selected
