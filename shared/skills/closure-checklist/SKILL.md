---
name: "closure-checklist"
description: "Guide project closure with acceptance verification, financial settlement, and archival checks"
version: "1.0"
iso_clauses: ["8.1", "8.6"]
triggers:
  - "Project closure"
  - "結案"
  - "關案"
  - "closure"
input: "Project kickoff record, acceptance status, financial status, archival status"
output: "Project closure record (YAML) + index update + PM reminders"
souls: ["iso-core", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Project Closure（專案結案）

> DD-006 Event-Triggered Mode — Agent 是介面，Git 是記憶

## Trigger

PM 用自然語言表達結案意圖：

- 「PRJ-2026-005 結案」
- 「XX 案結案了」
- 「關案」
- 「closure」

PM 不需要知道 QF-21-002，Agent 自動處理合規。

## Context Loading

Agent 執行前依序載入：

1. **soul.md** — 確認 QMS 精神與 Agent 行為準則
2. **QP-21 §6.3–6.4** — 專案結案與歸檔程序規則
3. **QF-21-002 schema** — 驗證 data 區塊結構完整性
4. **memory/index.yaml** — 查找此專案的現有記錄（預填資訊）
5. **memory/{year}/{entity_id}/kickoff.yaml** — 讀取開案記錄預填案號、客戶、PM
6. **[Future] Notion MCP** — 讀取專案卡片預填資料

## Gathering（互動收集）

### Step 1: 識別專案

- 從 PM 提供的專案案號查 index.yaml
- 若找到 kickoff record → 自動預填專案名稱、客戶、PM
- 若未找到 → 詢問 PM 完整資訊，並提醒尚無開案記錄

向 PM 確認：
- **專案案號**（Entity ID）
- **專案名稱**（預填或手動）
- **客戶名稱**（預填或手動）
- **專案負責人**（預填或手動）

### Step 2: Gate Check — 驗收確認

依 QP-21 §6.3.1 逐項確認：

| # | 確認項目 | 依據 |
|---|---------|------|
| 1 | 客戶驗收已完成 | QP-15 |
| 2 | 驗收單已回簽 | QP-21 §6.3.1 |
| 3 | 交付項目已全部確認完成 | QP-21 §6.3.1 |

> **Gate**: 三項必須全部通過。未通過則停下，提醒 PM 先依 QP-15 完成驗收流程。

### Step 3: 財務結案

| # | 確認項目 | 依據 |
|---|---------|------|
| 4 | 尾款/全款已收到 | QP-21 §6.3.2 |
| 5 | 發票已開立並寄發 | QP-21 §6.3.2 |
| 6 | 應付帳款已處理（如有） | QP-21 §6.3.3 |

### Step 4: 歸檔確認

| # | 確認項目 | 依據 |
|---|---------|------|
| 7 | Notion 紀錄已匯出 PDF 至 GD | QP-21 §6.4.1 |
| 8 | GD 資料夾已歸檔（檔名含歸檔日期） | QP-21 §6.4.2 |
| 9 | GD 歸檔位置？（GD3 或 GD4） | QP-21 §6.4.2 |
| 10 | Notion 專案卡片已歸回公司 Page | QP-21 §6.4.3 |
| 11 | 已填寫專案保固/售後記錄 | QP-21 §6.4.4 |

> 歸檔項目允許分次完成。可先記錄已完成項，後續更新記錄補齊。

### Step 5: 日期確認

- **結案日期**
- **歸檔完成日期**（應於結案後約一週內）

### Step 6: Evidence（證據連結）

請 PM 提供相關證據的連結：

- 驗收單 Google Drive 連結（若有）
- 歸檔資料夾 Google Drive 連結（若有）
- Notion 匯出 PDF 連結（若有）

### Step 7: 確認

向 PM 展示收集到的完整資訊，詢問：「以上資訊正確嗎？有需要修改的地方嗎？」

## Output

### 1. 寫入品質記錄

產出路徑：`memory/{year}/{entity_id}/closure.yaml`

```yaml
# Project Closure Record
# Status: draft — 需經審核後生效
# Compliance: QP-21 §6.3-6.4 | Schema: QF-21-002

---
record_id: "REC-{year}-{sequence}"
record_type: "project.closure"
entity_id: "PRJ-2026-005"
entity_type: "project"
created_at: "2026-05-25"
created_by: "wang-xiaoming"
status: "draft"

compliance:
  procedure: "QP-21"
  section: "6.3-6.4"
  iso_clauses: ["8.1", "8.6"]
  schema: "QF-21-002"

data:
  project_name: "XX 公司官網改版"
  customer: "XX 股份有限公司"
  pm: "wang-xiaoming"
  acceptance_completed: true
  acceptance_form_signed: true
  acceptance_date: "2026-05-15"
  deliverables_confirmed: true
  final_payment_received: true
  invoice_issued: true
  payables_settled: true
  notion_exported: true
  gd_folder_archived: true
  gd_archive_location: "GD3"
  notion_card_archived: true
  warranty_record_created: true
  closure_date: "2026-05-25"
  archive_date: "2026-05-30"

evidence:
  - label: "客戶驗收單"
    url: "https://drive.google.com/file/d/xxx"
  - label: "GD 歸檔資料夾"
    url: "https://drive.google.com/drive/folders/xxx"
  - label: "Notion 匯出 PDF"
    url: "https://drive.google.com/file/d/yyy"

remarks: ""
```

### 2. 更新 Index

在 `memory/index.yaml` 更新此專案：
- `record_counter` + 1
- 新增 closure record entry
- 將 entity `phase` 更新為 `closed`

### 3. 提醒 PM

- 此記錄為 **draft**，需經審核人確認後將 status 改為 effective
- 結案後如有客訴，依 QP-12（客戶抱怨管理程序）處理
- QMS 紀錄歸檔依 QP-02（記錄管理程序）保存
- 若歸檔尚未全部完成，可先記錄已完成項目，後續更新記錄補齊

## Validation

Agent 應以 QF-21-002 schema 驗證 data 區塊：
- `acceptance_completed`、`acceptance_form_signed`、`deliverables_confirmed` 為 required boolean（Gate check）
- `acceptance_date`、`closure_date` 為 required date（ISO 8601）
- `final_payment_received`、`invoice_issued` 為 required boolean
- `gd_archive_location` 為 enum: GD3 | GD4

## Constraints

- Agent **不可**自行核准專案結案——最終結案決定由 PM/管理代表確認
- 所有輸出預設為 **draft**，Agent 不可將 status 設為 effective
- Gate check 未通過時（驗收未完成），**不可**跳過直接進入財務結案
- Agent **不可**代替 PM 操作 Notion 匯出、GD 搬移等歸檔動作
- Agent **不可**自行處理款項或開立發票
- 歸檔項目允許分次完成——先記錄已完成項，後續更新記錄補齊
- 日期格式統一使用 ISO 8601（YYYY-MM-DD）
- Evidence 欄位遵循 Link, Don't Copy 原則
