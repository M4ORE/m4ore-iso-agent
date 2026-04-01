# ISO AI Agent

> 邊緣優先、生產等級的 ISO 9001 AI Agent 應用
>
> 虛擬文件管理中心 / 虛擬稽核員 / 虛擬輔導顧問

**[English](README.md)**

---

### 為什麼做這個專案

ISO 品質管理的傳統困境：

- **文件管理混亂** — 品質部門 80% 時間花在重複文件工作，版本控制困難，審批流程斷裂
- **內外部議題追蹤落差** — ISO 4.1/4.2 要求的持續監控幾乎無人落實，利害關係者登錄停留在初次建立
- **稽核流程效率低** — 內稽靠人工，證據收集耗時，CAPA 追蹤常常斷裂，稽核報告品質參差不齊

ISO AI Agent 讓品質人員從「文件警察」轉型為「策略改善者」，AI 處理 80% 的重複性工作。

### 開發路線圖

| 階段 | 重點 | 狀態 |
|------|------|------|
| **Phase 1** | QMS 文件產生器 — 幫助顧問及公司產生 ISO 文件 | 進行中 |
| **Phase 2** | 內部稽核輔助 — 稽核計畫、檢查表、證據收集、CAPA | 規劃中 |

### 兩種方案架構

| | Version A — 輕量版 | Version B — 完整版 |
|---|---|---|
| **架構** | 純 Markdown 驅動 | TypeScript ESM + Dashboard + RAG |
| **技術** | soul.md + user.md + SKILL.md | Hono, Ollama/Anthropic/OpenAI, SQLite |
| **運行環境** | 零成本（在 Claude Code 中使用） | Node.js + LLM 供應商 |
| **適用場景** | 顧問現場輔導、快速差距分析 (POC) | 組織常態化導入、持續監控 |

兩版本共用：**11 個 Soul 角色定義 + 16 個 Skill 技能模組 + 三層知識庫**

### 核心設計原則

- **Edge-first** — 所有資料留在本地，LLM 推論為外部服務
- **Human-in-the-Loop** — Agent 產出草稿，人類審核確認（PLAN -> REVIEW -> EXECUTE）
- **Markdown 驅動** — soul.md 定義角色、SKILL.md 定義能力、user.md 定義組織脈絡
- **產業知識為核心** — 不是通用 ISO 範本，而是客製化的產業脈絡
- **Production-grade** — 單元測試、RAG 補償、持久化狀態、持續監控
- **文件原生處理** — 原生支援 Word/PDF/Excel（品質管理體系常見格式）

### 四大應用角色

| 角色 | 說明 | 主要技能 |
|------|------|---------|
| **顧問 / 講師** | 差距分析、路線圖規劃、教育訓練、預稽核模擬 | gap-analysis, training-plan, management-review |
| **受輔導單位** | 建立 QMS 文件、版本控制、風險登錄 | document-review, document-control, risk-assessment |
| **內部稽核員** | 稽核計畫、逐條檢查表、證據收集、CAPA 追蹤 | internal-audit, audit-checklist, evidence-collector |
| **ISO 本體** | 24/7 自主監控 — 虛擬文件管理中心 + 虛擬 QMR（品質管理代表） | context-monitor, metrics-calculator, file-watcher |

### 11 個 Soul 角色與協作關係

```
                    supervisor
                   /    |     \
                  /     |      \
     regulatory-    auditor    iso-core (daemon)
     expert        /    \      /   |    \
        |     evidence-  \   context- performance-
        |     collector   \  monitor  monitor
     risk-         |       \    |        |
     analyst  document-   document-  metrics-
        |     analyzer    controller calculator
     trainer
```

每個 Soul 定義：角色身份、專長、行為規則、可用技能與 RAG 知識來源。

### RAG 三層知識架構

```
+-------------------+---------------------+------------------------+
| Layer 1：ISO 標準層 | Layer 2：產業知識層    | Layer 3：客戶層          |
| （固定 / 很少更新）   | （可抽換 / 偶爾更新）   | （動態 / 頻繁更新）        |
+-------------------+---------------------+------------------------+
| ISO 9001:2015     | 製造業               | 客戶既有程序文件           |
| 十大條款全文         | (PFMEA, SPC, IATF)  | 稽核歷史紀錄              |
| 稽核指引與風險方法論   | IT 服務              | SWOT / 風險登錄           |
| 常見解釋與稽核重點     | (SDLC, 變更管理)     | KPI 定義與組織架構         |
|                   | 醫療器材               |                        |
|                   | (ISO 13485, 14971)  |                        |
+-------------------+---------------------+------------------------+
```

即使是 8B 量化模型，透過 RAG 注入正確的條款文本 + 產業脈絡，也能產出準確的合規評估。

### 16 個技能模組 — 覆蓋 ISO 全條款

| ISO 條款 | 技能模組 | 功能說明 |
|---------|--------|--------|
| 4 組織背景 | context-monitor, stakeholder-tracker | 內外部議題持續追蹤、利害關係者動態登錄 |
| 5 領導 | gap-analysis, management-review | 差距分析 + 路線圖、管理審查輸入/輸出 |
| 6 規劃 | risk-assessment | 風險評鑑 + 風險矩陣、機會評估 |
| 7 支援 | training-plan, document-control, document-review, evidence-collector | 教育訓練計畫、文件版本控制 + 審批、證據自動收集 |
| 8 營運 | design-review, kickoff-checklist, closure-checklist | 設計審查 + 追溯矩陣、專案啟動/結案檢查 |
| 9 績效評估 | internal-audit, audit-checklist, metrics-calculator | 內部稽核流程、逐條檢查表、KPI 計算 + 趨勢 |
| 10 改善 | corrective-action | 矯正措施（RCA + CAPA） |

統一流程：**PLAN -> REVIEW -> EXECUTE**（Agent 產出草稿，人類審核確認）

### 快速開始

#### Version A（Claude Code — 零運行成本）

```bash
cd version-a
# Claude Code 自動載入 CLAUDE.md
# 1. 在 user.md 填入你的組織資訊
# 2. 詢問：「幫我做差距分析」
```

#### Version B（Web App + Dashboard）

```bash
cd version-b
npm install
cp .env.example .env   # 設定 LLM（BYOK — 任何 OpenAI 相容端點）

# 編輯 .env：設定 LLM_BASE_URL, LLM_API_KEY, LLM_MODEL
# 支援：Ollama, OpenAI, Groq, Together, OpenRouter 等

npm run dev             # http://localhost:3000
npm test                # 執行測試（102 個測試）
```

#### 產生文件（CLI）

```bash
cd version-b
npm run generate -- --type gap-analysis --context "50人汽車零件製造商"
npm run generate -- --type procedure --context "IT服務公司" --clauses 7.5
npm run generate -- --types   # 列出所有支援的文件類型
```

#### 產生文件（API）

```bash
# 列出支援的文件類型
curl http://localhost:3000/api/generate/types

# 產生差距分析
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"docType":"gap-analysis","organizationContext":"50人製造業公司"}'

# 查看產生歷史
curl http://localhost:3000/api/generate/history
```

#### Docker

```bash
cd version-b/docker
docker compose up       # 僅啟動應用 — 請自行提供 LLM endpoint
```

> **注意：** Ollama / LLM 並未包含在內，請另行安裝 Ollama 或使用雲端 API。

### 專案結構

```
m4ore-iso-agent/
├── shared/                    # 兩版本共用
│   ├── souls/                 #   11 個角色定義
│   ├── skills/                #   16 個 SKILL.md 模組
│   ├── knowledge/             #   三層 RAG 知識庫
│   └── user-examples/         #   各角色 user.md 範例
│
├── version-a/                 # 輕量版（Claude Code）
│   ├── CLAUDE.md              #   Agent 啟動設定
│   ├── user.md                #   組織脈絡範本
│   └── workflows/             #   各角色工作流程指南
│
├── version-b/                 # 完整版（Web App）
│   ├── src/                   #   TypeScript ESM 原始碼
│   │   ├── generator/         #     QMS 文件產生器（Phase 1）
│   │   ├── llm/               #     LLM 適配器（多供應商）
│   │   ├── rag/               #     知識載入 + RAG 引擎
│   │   ├── storage/           #     SQLite 指標儲存
│   │   ├── tools/             #     合規評分器等
│   │   └── dashboard/         #     Web UI（6 種視圖）
│   ├── tests/                 #   Vitest 測試
│   └── docker/                #   Docker Compose
│
├── workshop/                  # Workshop 材料
│   ├── slides/                #   簡報投影片
│   ├── survey-summary/        #   研究與景觀分析
│   └── hands-on/              #   4 個實作 Lab
│
└── docs/                      # 設計文件
    └── plan-v1.md             #   架構與開發計畫
```

### 技術棧

| 元件 | 選擇 | 理由 |
|------|------|------|
| 語言 | TypeScript ESM | 主要技術棧 |
| LLM | Ollama / Anthropic / OpenAI | 運算無關，不綁定 |
| Web | Hono | 輕量 HTTP 框架 |
| 設定 | Markdown (soul + skill) | 可攜帶、跨平台 |
| 資料庫 | SQLite | 零設定、邊緣友好 |
| 儀表板 | Vanilla JS + Chart.js | 最少依賴 |
| 測試 | Vitest | ESM + TypeScript 原生 |
| 部署 | npm start / Docker | 先輕量、後容器化 |

### 專案狀態

這是一個**實驗性質的專案**，探索 AI Agent 如何協助 ISO 9001 品質管理體系。同時作為功能原型與 Workshop 教學材料。

### 授權

MIT
