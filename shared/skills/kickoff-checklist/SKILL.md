---
name: "kickoff-checklist"
description: "Guide project kickoff with gate checks, evidence collection, and QMS record generation"
version: "1.0"
iso_clauses: ["8.1", "8.2.2"]
triggers:
  - "Project kickoff"
  - "開案"
  - "啟動新專案"
  - "kickoff"
input: "Project info from PM, contract/payment confirmation, QP-21 procedure"
output: "Project kickoff record (YAML) + index update + PM reminders"
souls: ["iso-core", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Project Kickoff（專案開案）

> DD-006 Event-Triggered Mode — Agent 是介面，Git 是記憶

## Trigger

PM 用自然語言表達開案意圖：

- 「PRJ-2026-005 開案了」
- 「XX 案 kickoff」
- 「啟動新專案」
- 「開案」

PM 不需要知道 QF-21-001，Agent 自動處理合規。

## Context Loading

Agent 執行前依序載入：

1. **soul.md** — 確認 QMS 精神與 Agent 行為準則
2. **QP-21 §6.1–6.2** — 專案啟動程序規則
3. **QF-21-001 schema** — 驗證 data 區塊結構完整性
4. **memory/index.yaml** — 確認此專案是否已有記錄（避免重複開案）
5. **[Future] Notion MCP** — 讀取專案卡片預填資料

## Gathering（互動收集）

### Step 1: 識別專案

向 PM 確認：
- **專案案號**（Entity ID，如 PRJ-2026-005）
- **專案名稱**
- **客戶名稱**
- **專案負責人（PM）**

若 index.yaml 中已有此專案的 kickoff 記錄，提醒 PM 並詢問是否要更新。

### Step 2: Gate Check — 委託確認

依 QP-21 §6.1 逐項確認，每項回答 是/否：

| # | 確認項目 | 依據 |
|---|---------|------|
| 1 | 已收到回簽之報價單或用印之合約 | QP-21 §6.1.1 |
| 2 | 預收款項已確認入帳（或後結條件已載明於合約） | QP-21 §6.1.2 |
| 3 | 匯款人與合約/報價單對象一致 | QP-21 §6.1.2 |

> **Gate**: 三項必須全部通過才可繼續。未通過則停下，提醒 PM 先處理。

### Step 3: 啟動資訊

| # | 確認項目 | 依據 |
|---|---------|------|
| 4 | 專案啟動日為何？ | QP-21 §6.2.1 |
| 5 | 啟動通知已以 service 信箱寄出？ | QP-21 §6.2.2 |
| 6 | 預計交付時程？ | QP-21 §6.2.2 |
| 7 | 交付範圍摘要？ | QP-21 §6.2.2 |

### Step 4: Evidence（證據連結）

請 PM 提供相關證據的連結（Link, Don't Copy）：

- Notion 專案卡片 URL（若有）
- 回簽合約 Google Drive 連結（若有）
- 啟動通知 Email 寄件記錄（收件人、日期）

> 不強制每項都有 URL，但至少要有足夠追溯資訊。

### Step 5: 確認

向 PM 展示收集到的完整資訊，詢問：「以上資訊正確嗎？有需要修改的地方嗎？」

## Output

### 1. 寫入品質記錄

產出路徑：`memory/{year}/{entity_id}/kickoff.yaml`

```yaml
# Project Kickoff Record
# Status: draft — 需經審核後生效
# Compliance: QP-21 §6.1-6.2 | Schema: QF-21-001

---
record_id: "REC-{year}-{sequence}"
record_type: "project.kickoff"
entity_id: "PRJ-2026-005"
entity_type: "project"
created_at: "2026-03-03"
created_by: "wang-xiaoming"
status: "draft"

compliance:
  procedure: "QP-21"
  section: "6.1-6.2"
  iso_clauses: ["8.1", "8.2.2"]
  schema: "QF-21-001"

data:
  project_name: "XX 公司官網改版"
  customer: "XX 股份有限公司"
  pm: "wang-xiaoming"
  contract_signed: true
  payment_confirmed: true
  payer_matches_contract: true
  kickoff_date: "2026-03-02"
  notification_sent: true
  expected_delivery: "30 個工作日"
  delivery_scope: "官網前後台改版，含 RWD 及後台管理系統"

evidence:
  - label: "Notion 專案卡片"
    url: "https://notion.so/m4ore/PRJ-2026-005"
  - label: "回簽合約"
    url: "https://drive.google.com/file/d/xxx"
  - label: "啟動通知 Email"
    ref: "service@m4ore.com → client@xx.com, 2026-03-02"

remarks: ""
```

### 2. 更新 Index

在 `memory/index.yaml` 新增或更新此專案的 entity entry：
- `record_counter` + 1
- 新增 entity（若不存在）+ record entry

### 3. 提醒 PM

- 此記錄為 **draft**，需經審核人確認後將 status 改為 effective
- 下一步銜接 QP-20（需求分析→設計→開發）
- 如需修改，可隨時要求 Agent 更新記錄

## Validation

Agent 應以 QF-21-001 schema 驗證 data 區塊：
- `contract_signed`、`payment_confirmed`、`payer_matches_contract` 為 required boolean（Gate check）
- `kickoff_date` 為 required date（ISO 8601）
- `notification_sent` 為 required boolean
- `expected_delivery`、`delivery_scope` 為 required string

## Constraints

- Agent **不可**自行核准專案啟動——最終啟動決定由 PM/管理代表確認
- 所有輸出預設為 **draft**，Agent 不可將 status 設為 effective
- Gate check 未通過時，**不可**跳過直接產出記錄
- Agent **不可**代替 PM 發送啟動通知 Email
- Agent **不可**自行操作 Notion 或 GD（由 PM 手動操作後回報）
- 日期格式統一使用 ISO 8601（YYYY-MM-DD）
- Evidence 欄位遵循 Link, Don't Copy 原則——不複製外部系統的詳細資料
