---
name: "document-control"
description: "Create and manage QMS procedure documents with proper coding, structure, and version control"
version: "1.0"
iso_clauses: ["7.5"]
triggers:
  - "Create procedure"
  - "建立程序"
  - "新增程序"
  - "new procedure"
  - "Document control"
  - "文件管制"
input: "Document requirements, ISO clause mapping, QP-01 coding rules, procedure template"
output: "Complete procedure document draft with YAML frontmatter and change record"
souls: ["iso-core", "supervisor"]
workflow: "PLAN -> REVIEW -> EXECUTE"
---

# Skill: Document Control — Create Procedure（文件管制 — 建立程序文件）

This skill handles the creation and management of QMS procedure documents, ensuring compliance with document control requirements (ISO 9001:2015 7.5) and organizational coding conventions (QP-01).

## 觸發條件 (Trigger)

- 使用者要求建立新的程序文件
- 文件變更申請（DCR）核准新增文件時
- 關鍵字：「建立程序」、「新增程序」、「create procedure」、「new procedure」

## 前置條件 (Prerequisites)

- 載入 soul.md（核心原則與行為準則）
- 載入程序文件範本（procedure template）
- 載入 QP-01（文件管制程序）中的文件編碼規則
- 載入 ISO 9001:2015 條款對應表
- 確認文件變更申請（DCR）已核准（若適用）

## 執行步驟 (Steps)

### 1. PLAN（計畫）

1. 收集程序文件所需資訊：
   - 文件名稱與範圍
   - 適用之 ISO 9001:2015 條款
   - 涉及之部門/角色
   - 主要流程步驟概述
2. 依據 QP-01 編碼規則指派文件編號（草案）
3. 確定文件結構：
   - YAML frontmatter（id, title, version, iso_clauses, owner, etc.）
   - 目的 (Purpose)
   - 範圍 (Scope)
   - 參考文件 (References)
   - 定義 (Definitions)
   - 權責 (Responsibilities)
   - 作業程序 (Procedure)
   - 相關表單 (Related Forms)
   - 附件 (Attachments)
4. 產生文件結構草稿

### 2. REVIEW（審查）← 人類審查點

- 將文件結構草稿提交給文件擁有者審查
- 等待人類確認：
  - 文件範圍是否適當
  - 流程步驟是否正確
  - 權責分配是否合理
  - ISO 條款對應是否完整
- 根據回饋修訂文件

### 3. EXECUTE（執行）

1. 依據核准之結構，填入完整內容
2. 產生完整的 YAML frontmatter
3. 撰寫各章節內容，確保：
   - 符合程序文件範本格式
   - ISO 條款對應正確
   - 交叉引用有效
   - 使用一致的術語
4. 識別需同步建立的相關表單/schema
5. 輸出完整程序文件草稿（draft）
6. 產生文件變更記錄條目

## Document Control Principles

- All documents must have unique identifiers per QP-01 coding rules
- Version control follows semantic versioning (major.minor)
- Documents go through draft -> review -> approved lifecycle
- Obsolete documents must be clearly marked and archived
- External documents must be identified and controlled

## 限制 (Constraints)

- Agent 不可自行核准程序文件
- 所有輸出預設為 draft
- 需通過人類審查才可生效
- 文件編號需由文件管制人員最終確認
- 新程序文件需經過完整的審查/核准流程（依 QP-01）
