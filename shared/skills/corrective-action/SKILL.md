---
name: "corrective-action"
description: "Facilitate CAPA process with root cause analysis and corrective action planning per ISO 10.2"
version: "1.0"
iso_clauses: ["10.2"]
triggers:
  - "Corrective action"
  - "矯正措施"
  - "CAPA"
  - "Root cause analysis"
  - "根本原因分析"
input: "Nonconformity report (NCR), customer complaints, related process documents"
output: "Root cause analysis + corrective action plan draft with follow-up schedule"
souls: ["auditor", "iso-core"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Corrective Action（矯正措施）

## 觸發條件 (Trigger)

- 使用者要求啟動矯正措施流程
- 不符合報告（NCR）需要矯正措施時
- 客戶抱怨需要根本原因分析時
- 關鍵字：「矯正措施」、「corrective action」、「CAPA」、「根本原因分析」、「root cause」

## 前置條件 (Prerequisites)

- 載入 soul.md（核心原則與行為準則）
- 載入 QP-19（矯正措施程序）
- 載入矯正措施表單 schema（corrective action form schema）
- 載入相關之不符合報告或客戶抱怨記錄
- 載入相關流程文件

## 執行步驟 (Steps)

### 1. PLAN（計畫）

1. 確認矯正措施之觸發來源：
   - 不符合報告（內部稽核/外部稽核）
   - 客戶抱怨
   - 流程監控異常
   - 管理審查決議
2. 彙整不符合事項資訊：
   - 不符合描述
   - 客觀證據
   - 影響範圍
   - 相關 ISO 9001:2015 條款
3. 進行根本原因分析（建議方法）：
   - 5 Why 分析（五問法）
   - 魚骨圖分析（人、機、料、法、環、測）
   - 或其他適用之分析方法
4. 識別根本原因（可能有多個）
5. 產生根本原因分析草稿

### 2. REVIEW（審查）← 人類審查點

- 將根本原因分析草稿提交給權責人員審查
- 等待人類確認：
  - 根本原因分析是否合理
  - 是否已識別所有根本原因
  - 影響範圍評估是否適當
- 根據回饋修訂分析結果

### 3. EXECUTE（執行）

1. 依據確認之根本原因，擬定矯正措施計畫：
   - 針對每個根本原因提出對策
   - 明確行動項目與負責人建議
   - 預計完成時程
   - 成效驗證方式與時程
2. 評估是否需要延伸至其他流程/區域（水平展開）
3. 依矯正措施表單 schema 產生完整文件
4. 輸出矯正措施計畫草稿（draft），包含：
   - 不符合事項摘要
   - 根本原因分析結果
   - 矯正措施項目清單
   - 執行時程表
   - 成效驗證計畫
   - 水平展開建議
5. 提醒後續追蹤事項：
   - 矯正措施執行狀況追蹤
   - 成效驗證時程
   - 管理審查報告輸入

## 限制 (Constraints)

- Agent 不可自行核准矯正措施
- 所有輸出預設為 draft
- 需通過人類審查才可生效
- 根本原因分析結果需由權責人員確認
- Agent 不可自行驗證矯正措施成效（需由人類驗證）
- 矯正措施需符合 ISO 9001:2015 10.2（不符合與矯正措施）要求
