# Incident Response for IT Services (IT 事件回應)

## Overview

Incident management handles service disruptions and maps to ISO 9001 Clause 8.7 (Nonconforming outputs) and 10.2 (Corrective action).

## Severity Levels

| Level | Description | Response Time | Resolution Target |
|-------|-------------|---------------|------------------|
| P1 — Critical | Service down, all users affected | 15 minutes | 4 hours |
| P2 — High | Major function impaired | 30 minutes | 8 hours |
| P3 — Medium | Minor function impaired, workaround exists | 2 hours | 24 hours |
| P4 — Low | Cosmetic or informational | 8 hours | 5 business days |

## Incident Process (ISO-Aligned)

1. **Detection & Logging** (8.7 — identify nonconforming output)
   - Log incident with timestamp, reporter, symptoms
   - Classify severity level
   - Assign to appropriate team

2. **Triage & Diagnosis** (9.1 — analysis)
   - Initial assessment of impact scope
   - Identify root cause or symptoms
   - Determine if workaround is possible

3. **Resolution & Recovery** (8.7 — deal with nonconforming output)
   - Implement fix or workaround
   - Verify service restored
   - Communicate to affected users

4. **Root Cause Analysis** (10.2 — corrective action)
   - For P1/P2: mandatory RCA within 5 business days
   - Methods: 5-Why, timeline analysis, fault tree
   - Identify systemic causes

5. **Corrective Action** (10.2 — prevent recurrence)
   - Define corrective measures
   - Assign owner and deadline
   - Verify effectiveness

6. **Post-Incident Review** (10.3 — continual improvement)
   - Document lessons learned
   - Update runbooks/playbooks
   - Share with team

## KPI Tracking

| KPI | Target | ISO Clause |
|-----|--------|-----------|
| Mean Time to Detect (MTTD) | ≤ 5 min (P1) | 9.1 |
| Mean Time to Respond (MTTR) | ≤ 15 min (P1) | 8.7 |
| Mean Time to Resolve (MTTR) | ≤ 4 hours (P1) | 8.7 |
| Incident recurrence rate | ≤ 5% | 10.2 |
| RCA completion rate (P1/P2) | 100% | 10.2 |
| Customer notification time | ≤ 30 min (P1) | 8.2.1 |

## Records Required

- Incident ticket (full lifecycle)
- Root cause analysis document (P1/P2)
- Corrective action record
- Post-incident review summary
- Communication log
