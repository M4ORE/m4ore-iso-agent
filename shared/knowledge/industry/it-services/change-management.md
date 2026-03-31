# Change Management for IT Services (IT 變更管理)

## Overview

Change management ensures controlled modifications to IT systems and services, aligning with ISO 9001 Clause 6.3 (Planning of changes) and 8.5.6 (Control of changes).

## Change Categories

| Category | Risk | Approval | Example |
|----------|------|----------|---------|
| Standard | Low | Pre-approved | Routine patches, scheduled updates |
| Normal | Medium | CAB review | New feature deployment, infrastructure change |
| Emergency | High | Expedited | Security hotfix, critical bug in production |

## Change Process (ISO-Aligned)

```
1. Request → 2. Impact Assessment → 3. Approval → 4. Implementation → 5. Review
   (8.2)        (6.1 Risk)           (5.3)         (8.5.1)            (9.1)
```

### Step Details

1. **Change Request (CR)**
   - Requester, description, justification, urgency
   - Affected systems and services
   - ISO ref: 8.2.1 (customer communication), 6.3

2. **Impact Assessment**
   - Risk analysis (likelihood × impact)
   - Affected stakeholders
   - Rollback plan
   - ISO ref: 6.1 (risk-based thinking)

3. **Approval**
   - Standard: Auto-approved per policy
   - Normal: Change Advisory Board (CAB)
   - Emergency: Designated authority + post-review
   - ISO ref: 5.3 (organizational authority)

4. **Implementation**
   - Follow approved plan
   - Document all actions taken
   - Test in staging before production
   - ISO ref: 8.5.1 (controlled conditions)

5. **Post-Implementation Review (PIR)**
   - Verify change achieved objectives
   - Document lessons learned
   - Update CMDB if applicable
   - ISO ref: 9.1 (analysis and evaluation)

## Records Required (Clause 7.5)

- Change request form (with approval trail)
- Impact assessment document
- Test results (pre/post change)
- Implementation log
- PIR summary

## Audit Checkpoints

- Are all changes logged and traceable?
- Is risk assessment performed for every change?
- Are emergency changes reviewed post-implementation?
- Is there evidence of testing before production deployment?
