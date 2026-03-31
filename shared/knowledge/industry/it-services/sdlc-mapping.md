# SDLC to ISO 9001 Mapping (軟體開發生命週期對照)

## Overview

Maps Software Development Life Cycle phases to ISO 9001:2015 clauses for IT service organizations.

## Phase Mapping

| SDLC Phase | ISO 9001 Clause | Key Activities |
|-----------|-----------------|---------------|
| Requirements | 8.2 (Product requirements) | Customer requirements gathering, feasibility review, contract review |
| Design | 8.3 (Design & development) | Architecture design, design review, design verification |
| Development | 8.5.1 (Production control) | Coding, code review, unit testing, version control |
| Testing | 8.6 (Release) | Integration testing, UAT, acceptance criteria verification |
| Deployment | 8.5.1 (Service provision) | Release management, deployment procedures |
| Maintenance | 8.5.5 (Post-delivery) | Bug fixes, patches, customer support |
| Retirement | 7.5.3 (Document control) | Data migration, archival, decommission |

## Agile/Scrum Alignment

| Scrum Ceremony | ISO 9001 Purpose |
|---------------|-----------------|
| Sprint Planning | 8.1 Operational planning |
| Daily Standup | 9.1 Monitoring (process performance) |
| Sprint Review | 8.3.4 Design review, 8.6 Release verification |
| Sprint Retrospective | 10.3 Continual improvement |
| Backlog Refinement | 8.2.2 Requirements determination |

## Quality Gates

| Gate | Required Evidence | ISO Clause |
|------|------------------|-----------|
| G1: Requirements signed off | Requirements spec, customer approval | 8.2.3 |
| G2: Design approved | Design doc, review minutes | 8.3.3 |
| G3: Code complete | Code review records, unit test results | 8.5.1 |
| G4: Test passed | Test report, bug closure summary | 8.6 |
| G5: Deployment approved | Release notes, rollback plan | 8.5.1 |

## IT-Specific KPIs

| KPI | Target | ISO Clause |
|-----|--------|-----------|
| Sprint velocity | Stable trend | 9.1 |
| Bug escape rate | ≤ 2% | 8.7, 10.2 |
| Code review coverage | 100% | 8.5.1 |
| Customer satisfaction (CSAT) | ≥ 85% | 9.1.2 |
| On-time delivery | ≥ 95% | 8.1 |
| Mean time to resolve (MTTR) | ≤ 4 hours (P1) | 8.5.5 |
