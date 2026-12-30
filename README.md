# Your Name
## 算命
### 網址：[http://babyblue94520.github.io/your-name/dist/](http://babyblue94520.github.io/your-name/dist/)
#### 前言

    因為要成公司，需要算一個運勢不錯的公司名稱，透過算命師得到名稱組合的公式，如果靠人工的方式很難找到一個運勢好又喜歡的名稱，於是開發這個系統來幫助自己算公司名稱~~
    
#### 功能以下：

1. #### 首頁：

  依需求選擇要使用的功能。

  * 操作指南：

    各功能的操作步驟、名詞說明與常見問題。各頁右上角的「操作指南」會直接打開該頁的說明。
  
2. #### 公司：

  * 名字運勢：
  
    幫您計算公司名稱的運勢，不好也別灰心，事在人為，人定勝天。

  * 找名字：
    
    準備開公司的朋友有福了，讓您快速找到滿意、風水好的名字。
   
  * 筆劃運勢說明：
    
    說明公司名稱的總筆劃的五行跟運勢。

  * 好名字規則：
    
    教您如何找到符合自己的公司名字。
  
3. #### 姓名學：

  * 名字運勢：
    
    輸入姓名，查看五格、三才與每個字的意思。

  * 找名字：
    
    根據三才配置，快速找出您喜歡的名字組合。
   
  * 三才配置：
    
    姓名學最重要者乃不離天、地、人三格，三格配置又稱為三才配置，命名時不可偏為陽數或陰數之一方。

  * 1-81數吉凶：
    
    數字的吉凶，就是數理，數字從1——81都有各自的數理涵義哦。數字中，單數代表陽，雙數代表陰，1、2代表木，3、4是火，5、6是土，7、8是金，9和0代表水。
  
4. #### 字典維護：

    依字、筆劃（康熙字典）、五行查詢字典。修改只在目前頁面有效，下載後取代 `src/assets/js` 裡的 `words.js` 或 `words-extra.js` 才會保留。

    五行標示「推定」的字，是依部首與聲母推算，沒有其他資料佐證，僅供參考。

    共收錄 101,997 字，涵蓋 Unicode 的所有漢字。可選字放在 `words.js`（10,430 字），其他放在 `words-extra.js`（91,567 字），網頁開啟後在背景載入，只供查詢，不會出現在找名字的選字清單。

    簡化字的筆劃與五行依繁體字計算。查不到字義的字標示「字義待考」，並寫出讀音或出處。

    補充字的資料來源：Unicode Unihan、[《康熙字典》全文](https://github.com/7468696e6b/kangxiDictText)、[全字庫](https://www.cns11643.gov.tw/)（讀音）、[cjkvi-variants](https://github.com/cjkvi/cjkvi-variants)（異體字）、[yi-bai/ids](https://github.com/yi-bai/ids)（字形）、[Wiktionary](https://kaikki.org/)（喃字、壯字等，CC BY-SA，釋義另行撰寫）、[HDIC](https://github.com/shikeda/HDIC)（《玉篇》，CC BY-SA 4.0）、[qieyun-data](https://github.com/nk2028/qieyun-data)（《廣韻》）。

#### 架構：

  [舊版](http://babyblue94520.github.io/CompanyFortune)，利用Angular翻新。

#### 開發

使用 Angular 22，需要 Node 24.15 以上（或 22.22.3 以上的 22 版）。

| 指令 | 用途 |
|---|---|
| `npm ci` | 安裝套件 |
| `npm start` | 本機開發，開啟 http://localhost:4200/ ，存檔後自動更新 |
| `npm run build-prod` | 建置到 `dist/`，也就是 GitHub Pages 使用的內容 |
| `npm test` | 執行測試 |
| `npm run lint` | 檢查語法 |

不要執行 `npm audit fix --force`，它會跨版本更換套件，造成版本互相不合。
