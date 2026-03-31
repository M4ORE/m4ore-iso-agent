---
name: "document-review"
description: "Review QMS documents for completeness, format compliance, ISO mapping, and cross-references"
version: "1.0"
iso_clauses: ["7.5"]
triggers:
  - "Review document"
  - "審查文件"
  - "文件檢查"
  - "document check"
input: "Target QMS document, procedure template, ISO clause mapping, related documents list"
output: "Document review report with findings classified by severity"
souls: ["iso-core", "auditor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Review Document（審查文件）

## 觸發條件 (Trigger)

- 使用者要求審查 QMS 文件
- Pull Request 提交文件變更時
- 關鍵字：「審查文件」、「review document」、「文件檢查」、「document check」

## 前置條件 (Prerequisites)

- 載入 soul.md（核心原則與行為準則）
- 載入待審查之文件
- 載入程序文件範本（用於格式比對）
- 載入 ISO 9001:2015 條款對應表
- 載入相關聯之文件清單（用於交叉引用檢查）

## 執行步驟 (Steps)

### 1. PLAN（計畫）

1. 識別待審查文件之類型（程序/表單/手冊/外部文件）
2. 確定審查項目清單：
   - YAML frontmatter 完整性檢查
   - 格式符合性檢查
   - ISO 條款對應檢查
   - 交叉引用有效性檢查
   - 內容一致性檢查
3. 載入所有需要比對的參照文件

### 2. REVIEW（審查）← 人類審查點

執行自動化檢查並產生審查報告：

**a. Frontmatter 完整性檢查**
- 必要欄位是否齊全（id, title, version, status, iso_clauses, owner, last_reviewed）
- 欄位值格式是否正確
- 版本號是否符合規則

**b. 格式符合性檢查**
- 是否遵循程序文件範本結構
- 章節順序是否正確
- 必要章節是否完整

**c. ISO 條款對應檢查**
- frontmatter 中的 iso_clauses 是否有效
- 內容是否涵蓋所聲明之 ISO 條款要求
- 是否有遺漏的條款對應

**d. 交叉引用有效性檢查**
- 引用之文件編號是否存在
- 引用之表單編號是否存在
- 連結路徑是否有效

**e. 內容一致性檢查**
- 術語使用是否一致
- 權責描述是否與其他文件一致
- 流程描述是否有矛盾

將審查結果報告提交給人類審查者，由人類做最終判定。

### 3. EXECUTE（執行）

1. 彙整所有審查發現，產生審查報告草稿
2. 審查報告包含：
   - 審查摘要（通過/有發現/建議修改）
   - 各項檢查結果明細
   - 發現事項清單（依嚴重程度排序）
   - 建議改善措施
3. 輸出審查報告（draft）
4. 若為 PR 審查，以 review comment 形式輸出

## 限制 (Constraints)

- Agent 不可自行核准或駁回文件
- 所有輸出預設為 draft
- 需通過人類審查才可生效
- Agent 的審查僅為輔助性質，不取代正式的文件審查流程
- 最終的文件審查/核准權限歸屬人類
