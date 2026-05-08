# QuickSplit — 交接文件

## 這是什麼

一個 Mobile-first 的朋友分帳 Web App，支援 7 位固定成員、即時同步（Supabase Realtime），以及「最少轉帳次數」的結算功能。

---

## 你還需要做的事（必要）

### 1. 建立 Supabase 專案

1. 前往 [supabase.com](https://supabase.com) 建立帳號並新增一個 Project
2. 進入專案後，點左側 **SQL Editor**
3. 複製 [`supabase/schema.sql`](supabase/schema.sql) 的全部內容貼入並執行
   - 這會建立 `members`、`bills`、`bill_splits` 三張表
   - 自動塞入 7 位成員（A～G）
   - 開啟三張表的 Realtime

### 2. 設定環境變數

在 `quicksplit/` 目錄下建立 `.env.local` 檔案：

```
NEXT_PUBLIC_SUPABASE_URL=https://你的專案ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon金鑰
```

去哪裡找金鑰：Supabase 專案 → **Project Settings** → **API** → Project URL 和 anon public key

### 3. 啟動開發伺服器

```bash
cd quicksplit
npm run dev
```

打開 http://localhost:3000 即可使用。

---

## 部署到 Vercel（選用）

```bash
# 安裝 Vercel CLI
npm i -g vercel

cd quicksplit
vercel
```

在 Vercel 的 Environment Variables 裡加入 `NEXT_PUBLIC_SUPABASE_URL` 和 `NEXT_PUBLIC_SUPABASE_ANON_KEY`，和 `.env.local` 一樣的值。

---

## 功能說明

### Dashboard（首頁）
- 頂部列顯示 7 位成員名稱，**點任何一個名字可以直接改名**
- 名字改動即時同步給所有人
- 下方是帳目列表，由新到舊排列
- 點「編輯」可以修改或刪除帳目

### 新增帳目（➕）
1. 輸入**項目名稱**（例：晚餐）
2. 輸入**總金額**
3. 選擇**付款人**（誰先付）
4. 勾選**分攤成員**
   - 不輸入金額 → 自動平均分攤剩餘金額
   - 輸入金額 → 鎖定該金額，其餘勾選者均分剩餘
   - 點 ✕ 可清除手動輸入，回到自動模式

### 結算（💰）
- 顯示每位成員的**淨餘額**（正數=別人欠他，負數=他欠別人）
- **最少轉帳次數**：用貪婪算法算出最少幾筆轉帳可以結清所有債務
- 資料是累積的，不會自動清零

---

## 專案結構

```
quicksplit/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard
│   │   ├── bills/new/page.tsx          # 新增帳目
│   │   ├── bills/[id]/edit/page.tsx    # 編輯帳目
│   │   └── settlement/page.tsx         # 結算
│   ├── components/
│   │   ├── BottomNav.tsx               # 底部導覽列
│   │   ├── MembersBar.tsx              # 成員名稱列（可編輯）
│   │   ├── BillCard.tsx                # 單筆帳目卡片
│   │   ├── BillList.tsx                # 帳目列表（含 Realtime）
│   │   ├── BillForm.tsx                # 新增/編輯表單
│   │   └── SettlementView.tsx          # 結算顯示（含 Realtime）
│   └── lib/
│       ├── types.ts                    # TypeScript 型別
│       ├── split.ts                    # 分攤計算邏輯（純函數）
│       ├── settlement.ts               # 結算算法（純函數）
│       └── supabase/
│           ├── client.ts               # 瀏覽器端 Supabase client
│           └── server.ts               # Server Component 用 Supabase client
├── supabase/
│   └── schema.sql                      # 資料庫 schema + seed
├── .env.local.example                  # 環境變數範本
└── HANDOFF.md                          # 本文件
```

---

## 核心算法

### 分攤計算 (`src/lib/split.ts`)

```
1. 手動輸入金額的成員 → 金額鎖定
2. 未輸入的成員 → 均分剩餘金額
   剩餘 = 總金額 - 所有手動金額之和
   自動金額 = 剩餘 / 未輸入人數
```

### 最少轉帳（`src/lib/settlement.ts`）

```
1. 計算每人淨餘額：
   net[付款人] += 每筆帳的總金額
   net[分攤者] -= 每筆帳中該人的分攤金額

2. 貪婪配對：
   最大債主 vs 最大債務人 → 一次轉帳抵消最多金額
   重複直到所有人結清
```

---

## 技術棧

| 技術 | 版本 | 用途 |
|---|---|---|
| Next.js | 16.2.5 | App Router，SSR + Client Components |
| React | 19.2.4 | UI |
| Tailwind CSS | 4.x | 樣式（v4 語法：`@import "tailwindcss"`）|
| Supabase JS | 2.x | 資料庫操作 + Realtime 訂閱 |
| @supabase/ssr | 0.x | Server Component 用的 Supabase client |
| TypeScript | 5.x | 型別安全 |

---

## 常見問題

**Q: 即時更新沒有作用？**  
確認 Supabase SQL Editor 裡有執行 `alter publication supabase_realtime add table ...` 那三行。

**Q: 頁面出現 500 錯誤？**  
檢查 `.env.local` 的 URL 和 Key 是否正確，且沒有多餘空格。

**Q: 分攤金額有小數問題？**  
例如 100 ÷ 3 = 33.33...。App 會四捨五入到兩位小數，可能有 ±0.01 的差距，這是正常的。如果需要精確到個位數，可以手動調整其中一人的金額。
