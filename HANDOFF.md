# 麻辣勾餓團台中看阿南 — 交接文件

## 這是什麼

7 人固定成員的朋友分帳 Web App，支援即時同步（Supabase Realtime）以及「最少轉帳次數」結算。

---

## 已上線資訊

| 項目 | 內容 |
|---|---|
| **線上網址** | Vercel 部署（連結在 Vercel Dashboard 查） |
| **GitHub** | https://github.com/Sallynium/betsu-betsu |
| **Supabase 專案** | https://lpnnmfjyvlgnudkainsi.supabase.co |

> 推送到 GitHub `main` branch 會自動觸發 Vercel 重新部署。

---

## 本地開發

```bash
# 在 repo 根目錄（即 Next.js 專案根目錄）
npm run dev
```

打開 http://localhost:3000 即可使用。

`.env.local` 已建立，內容：
```
NEXT_PUBLIC_SUPABASE_URL=https://lpnnmfjyvlgnudkainsi.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_Ha3euH7-Hidelqr17YwkHQ_AfGsPlcU
```

---

## 成員名單

| ID | 名字 |
|---|---|
| 1 | Ruru |
| 2 | 女毛 |
| 3 | 寧寧 |
| 4 | 吉哥哥 |
| 5 | ovob |
| 6 | 波奇塔 |
| 7 | 毛毛0 |

要改名字：直接去 Supabase SQL Editor 執行 `UPDATE members SET name = '新名字' WHERE id = X;`

---

## 功能說明

### Dashboard（首頁）
- 頂部列顯示 7 位成員名稱（純顯示，不可點擊改名）
- 下方是帳目列表，由新到舊排列
- 點「編輯」可以修改或刪除帳目

### 新增帳目（➕）
1. 輸入**項目名稱**
2. 輸入**總金額**
3. 選擇**付款人**
4. 分攤成員**預設全員勾選**
   - 不輸入金額 → 自動平均分攤
   - 輸入金額 → 鎖定，其餘人均分剩餘
   - 點 ✕ 可清除手動金額，回到自動模式

### 結算（💰）
- 顯示每位成員的淨餘額（綠色=收款方、紅色=付款方）
- 最少轉帳次數：貪婪算法算出最少幾筆可結清
- 資料累積，不會自動清零

---

## 主題色票

| 用途 | Hex |
|---|---|
| 背景 | `#FDFCF8` |
| 主色（按鈕/金額/header）| `#7D8E95` |
| 成員標籤 | `#E5D3B3` |
| 邊框/次要 | `#C7B7A3` |
| 文字 | `#3D3D3D` |
| 欠錢（付款方）| `#B35D58` |
| 收錢（收款方）| `#5B7B61` |

---

## 專案結構

```
(repo root = Next.js 專案根目錄)
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Dashboard
│   │   ├── bills/new/page.tsx          # 新增帳目
│   │   ├── bills/[id]/edit/page.tsx    # 編輯帳目
│   │   └── settlement/page.tsx         # 結算
│   ├── components/
│   │   ├── BottomNav.tsx               # 底部導覽列
│   │   ├── MembersBar.tsx              # 成員名稱列（純顯示）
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
└── supabase/
    └── schema.sql                      # 資料庫 schema + seed
```

---

## 核心算法

### 分攤計算 (`src/lib/split.ts`)

```
1. 手動輸入金額的成員 → 金額鎖定
2. 未輸入的成員 → 均分剩餘
   剩餘 = 總金額 - 所有手動金額之和
   自動金額 = 剩餘 / 未輸入人數
```

### 最少轉帳 (`src/lib/settlement.ts`)

```
1. 計算每人淨餘額：
   net[付款人] += 每筆帳總金額
   net[分攤者] -= 每筆帳中該人的分攤金額

2. 貪婪配對：
   最大債主 vs 最大債務人 → 一次轉帳抵消最多金額
   重複直到所有人結清
```

---

## 技術棧

| 技術 | 版本 | 用途 |
|---|---|---|
| Next.js | 15.x | App Router，SSR + Client Components |
| React | 19.x | UI |
| Tailwind CSS | 4.x | 樣式（v4 語法：`@import "tailwindcss"`）|
| Supabase JS | 2.x | 資料庫操作 + Realtime 訂閱 |
| @supabase/ssr | 0.x | Server Component 用的 Supabase client |
| TypeScript | 5.x | 型別安全 |

---

## 常見問題

**Q: 即時更新沒有作用？**  
確認 Supabase SQL Editor 裡有執行 `alter publication supabase_realtime add table ...` 那三行。

**Q: Vercel 上出現 Server Component 錯誤？**  
去 Vercel → 專案 → Settings → Environment Variables，確認兩個環境變數都有設，然後重新 Redeploy。

**Q: 分攤金額有小數問題？**  
例如 100 ÷ 3 = 33.33...。App 四捨五入到兩位小數，可能有 ±0.01 差距，屬正常。可手動調整其中一人金額。
