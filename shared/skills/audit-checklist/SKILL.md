---
name: "audit-checklist"
description: "Generate audit checklists with ISO clause mapping and verification criteria"
version: "1.0"
iso_clauses: ["9.2"]
triggers:
  - "Generate audit checklist"
  - "稽核檢查表"
  - "audit checklist"
  - "查核清單"
input: "Target procedure document, ISO 9001:2015 clause mapping, previous audit results"
output: "Structured audit checklist with verification items per QF-17-002 schema"
souls: ["auditor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Generate Audit Checklist（產生稽核檢查表）

## 觸發條件 (Trigger)

- 使用者要求產生稽核檢查表
- 內部稽核技能（internal-audit）執行階段呼叫
- 關鍵字：「稽核檢查表」、「audit checklist」、「查核清單」

## 前置條件 (Prerequisites)

- 載入 soul.md（核心原則與行為準則）
- 載入目標程序文件（待稽核之程序）
- 載入該程序對應之 ISO 9001:2015 條款
- 載入 QF-17-002 schema（稽核檢查表結構）
- 載入前次該區域之稽核結果（若有）

## 執行步驟 (Steps)

### 1. PLAN（計畫）

1. 解析目標程序文件，提取關鍵流程步驟與控制點
2. 對應 ISO 9001:2015 條款要求，識別應查核項目
3. 參考前次稽核結果，納入需追蹤之改善事項
4. 規劃檢查表結構：
   - 依流程順序或 ISO 條款順序組織
   - 每個查核項目包含：查核問題、ISO 條款參照、預期證據、判定標準
5. 產生檢查表草稿大綱

### 2. REVIEW（審查）← 人類審查點

- 將檢查表草稿大綱提交給稽核員/品質代表審查
- 等待人類確認：
  - 查核項目是否完整且適當
  - 是否需新增特定關注項目
  - 抽樣範圍是否合理
- 根據回饋調整檢查表

### 3. EXECUTE（執行）

1. 依據核准之大綱，產生完整的稽核檢查表
2. 每個查核項目包含：
   - 項次編號
   - ISO 9001:2015 條款參照
   - 查核問題（具體、可驗證）
   - 應查閱之文件/記錄
   - 預期符合之證據描述
   - 判定欄位（符合/不符合/觀察/不適用）
   - 備註欄位
3. 依 QF-17-002 schema 格式化輸出
4. 標記為 draft 狀態

## 限制 (Constraints)

- Agent 不可自行核准檢查表
- 所有輸出預設為 draft
- 需通過人類審查才可生效
- 檢查表僅供稽核參考，稽核員可依實際情況調整
- Agent 不可自行判定符合/不符合
