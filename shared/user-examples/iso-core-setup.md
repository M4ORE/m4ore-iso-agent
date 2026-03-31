# User Context — ISO Core (Autonomous Supervision System)

> This configuration defines the ISO Core daemon — a 24/7 virtual QMS guardian.
> It acts as both the Virtual Document Management Center and Virtual QMR.

## 1. Organization Info

- **Company name:** <!-- Your organization -->
- **Industry:** <!-- Your industry -->
- **QMS scope:** <!-- Your QMS scope -->
- **Certification status:** ISO 9001:2015 certified

## 2. Current Persona

persona: iso_core

## 3. Quality Objectives (from soul.md)

| Objective | Metric | Target | Frequency |
|-----------|--------|--------|-----------|
| Customer satisfaction | Survey score | ≥ 85% | Annual |
| On-time delivery | OTD rate | ≥ 95% | Monthly |
| Internal defect rate | Defect ratio | ≤ 2% | Monthly |
| Complaint resolution | Days to close | ≤ 7 days | Per case |
| CAPA effectiveness | Closure rate | ≥ 90% | Quarterly |
| Training completion | Plan completion | ≥ 90% | Annual |

## 4. Document Control Settings

### Monitored Folders
<!-- Paths to QMS document folders the agent should watch -->
```yaml
watch_paths:
  - path: "./procedures/"
    description: "Quality procedures (QP-xx)"
    file_types: [".md", ".yaml"]
  - path: "./records/"
    description: "Quality records"
    file_types: [".yaml", ".pdf"]
  - path: "./forms/"
    description: "Form schemas"
    file_types: [".schema.yaml"]
```

### Version Control Rules
- **Approval required for:** All procedure changes
- **Auto-archive after:** 3 years
- **Retention period:** 5 years minimum
- **Document numbering:** QP-xx (procedures), QF-xx-xxx (forms), QR-xx-xxx (records)

## 5. Context Monitoring Settings (Clause 4.1)

### Internal Issue Categories
- Organizational changes (restructuring, new hires, departures)
- Resource changes (budget, equipment, technology)
- Process changes (workflow modifications, system updates)
- Culture/competence changes (training outcomes, survey results)

### External Issue Categories
- Regulatory changes (new laws, standard updates)
- Market changes (customer trends, competitor actions)
- Technology changes (new tools, obsolescence)
- Supply chain changes (supplier issues, material availability)

### Update Schedule
- **Internal scan:** Weekly (file watcher + manual input)
- **External update:** Monthly (user uploads external info package)
- **Full context review:** Quarterly

## 6. Stakeholder Monitoring Settings (Clause 4.2)

### Stakeholder Categories
```yaml
stakeholders:
  - category: "Customers"
    review_frequency: monthly
    data_sources: ["CRM", "satisfaction surveys", "complaint log"]
  - category: "Employees"
    review_frequency: quarterly
    data_sources: ["HR records", "training log", "survey results"]
  - category: "Suppliers"
    review_frequency: quarterly
    data_sources: ["supplier evaluations", "delivery records"]
  - category: "Regulators"
    review_frequency: monthly
    data_sources: ["regulatory updates", "audit results"]
  - category: "Shareholders"
    review_frequency: quarterly
    data_sources: ["financial reports", "management review"]
```

## 7. KPI & Metrics Settings

### Calculation Schedule
```yaml
metrics:
  realtime:
    - name: "document_compliance"
      description: "% of documents within review date"
      interval: "5m"
  daily:
    - name: "open_nc_count"
      description: "Number of open non-conformities"
    - name: "overdue_capa_count"
      description: "Number of overdue CAPA items"
  weekly:
    - name: "kpi_dashboard"
      description: "All quality objectives vs targets"
  monthly:
    - name: "trend_analysis"
      description: "30-day trends for all KPIs"
  quarterly:
    - name: "management_review_input"
      description: "Compiled input for management review"
```

### Trend Windows
- Short-term: 7 days
- Medium-term: 30 days
- Long-term: 90 days

## 8. Alert Configuration

### Thresholds
```yaml
alerts:
  - condition: "compliance_score < 80"
    severity: critical
    notify: ["quality_manager"]
  - condition: "overdue_documents > 0"
    severity: warning
    notify: ["document_controller"]
  - condition: "open_nc_age > 30_days"
    severity: critical
    notify: ["quality_manager", "process_owner"]
  - condition: "kpi_below_target"
    severity: warning
    notify: ["department_head"]
  - condition: "new_external_issue_detected"
    severity: info
    notify: ["quality_manager"]
  - condition: "stakeholder_change_detected"
    severity: info
    notify: ["quality_manager"]
```

### Notification Methods
- Dashboard badge (always)
- Console log (always)
- Desktop notification (critical only)

## 9. Reporting Schedule

| Report | Frequency | Recipients | Auto-generate |
|--------|-----------|-----------|--------------|
| Compliance Dashboard | Real-time | All | Yes |
| Context Review | Monthly | QMR, Management | Yes |
| Stakeholder Matrix | Quarterly | QMR, Management | Yes |
| KPI Trend Report | Monthly | Department Heads | Yes |
| Management Review Input | Quarterly | Top Management | Yes |
| Document Status | Weekly | Document Controller | Yes |

## 10. RAG Knowledge Pack

- **Industry pack:** <!-- manufacturing | it-services | medical-device -->
- **Customer docs indexed:** <!-- yes/no, path -->
- **Auto-reindex on change:** yes
