---
name: "internal-audit"
description: "Plan and prepare internal audits with checklists per ISO 9001:2015 clause 9.2"
version: "1.0"
iso_clauses: ["9.2"]
triggers:
  - "Internal audit"
  - "內部稽核"
  - "audit plan"
  - "稽核計畫"
input: "QP-17 procedure, previous audit results, ISO 9001:2015 clause mapping"
output: "Audit plan draft + audit checklists for each audited area"
souls: ["auditor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Internal Audit（內部稽核）

## 觸發條件 (Trigger)

- 使用者要求執行內部稽核
- 使用者要求產生稽核計畫
- 年度稽核排程到期時由使用者觸發
- 關鍵字：「內部稽核」、「audit plan」、「稽核計畫」

## 前置條件 (Prerequisites)

- 載入 soul.md（核心原則與行為準則）
- 載入 QP-17（內部稽核程序）
- 載入 QF-17-001 schema（稽核計畫表單結構）
- 載入 QF-17-002 schema（稽核檢查表結構，若需要）
- 確認前次稽核結果記錄（若有）

## 執行步驟 (Steps)

### 1. PLAN（計畫）

1. 讀取 QP-17 程序要求，確認稽核範圍與準則
2. 識別待稽核之流程/部門及對應之 ISO 9001:2015 條款
3. 參考前次稽核結果，識別需重點關注的區域
4. 依據 QF-17-001 schema 產生稽核計畫草稿，包含：
   - 稽核目的與範圍
   - 稽核準則（適用的 ISO 條款、程序文件）
   - 稽核時程安排
   - 稽核員指派建議（需人類確認）
   - 受稽核部門/流程
5. 輸出稽核計畫草稿（draft）供人類審查

### 2. REVIEW（審查）← 人類審查點

- 將稽核計畫草稿提交給品質管理代表審查
- 等待人類確認或修改以下項目：
  - 稽核範圍是否適當
  - 稽核員指派是否合理（獨立性要求）
  - 時程安排是否可行
  - 是否需要新增/刪除稽核項目
- 根據人類回饋修訂計畫

### 3. EXECUTE（執行）

1. 依據核准之稽核計畫，為每個受稽核區域產生稽核檢查表
2. 檢查表包含：
   - 對應的 ISO 9001:2015 條款要求
   - 具體的查核問題/項目
   - 應查閱之文件/記錄清單
   - 抽樣建議
3. 輸出所有檢查表草稿（draft）供稽核員使用
4. 提醒人類：實際稽核執行須由合格稽核員進行

## 限制 (Constraints)

- Agent 不可自行核准稽核計畫
- Agent 不可自行執行稽核（稽核須由人類稽核員執行）
- 所有輸出預設為 draft
- 需通過人類審查才可生效
- 稽核員不得稽核自身工作（獨立性要求，ISO 9001:2015 9.2.2）
- Agent 僅提供輔助性建議，最終判定由人類決定
