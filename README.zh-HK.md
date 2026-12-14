<div align="center">

🇺🇸 [English](README.md) | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 **繁體中文** | 🇯🇵 [日本語](README.ja.md)

<img src="app/src/main/ic_main-playstore.png" alt="CV-PASS 標誌" width="96" />

# CV-PASS

**輕觸場所的 NFC 標籤，出示在自己手機上核實的疫苗通行證，即可入場。**

[![Live demo](https://img.shields.io/badge/demo-try%20it%20in%20the%20browser-2B57D6)](https://jumincho.github.io/covid-pass-nfc/)
[![CI](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Award](https://img.shields.io/badge/2021%20JBNU%20CS%20Project%20Competition-Silver-silver)

<a href="https://jumincho.github.io/covid-pass-nfc/">
  <img src="docs/assets/demo-en.gif" width="640" alt="全州一間韓屋咖啡店的像素畫。一位訪客走到門前，輕觸門邊的 NFC 標籤，隨即彈出「Checked in」對話氣泡。" />
</a>

**[在瀏覽器試用示範](https://jumincho.github.io/covid-pass-nfc/)**

</div>

## 項目緣起

2021 年，韓國每個場所都必須備存入場紀錄，以便追蹤接觸者，由 11 月起訪客更須證明已接種疫苗。在門口，這意味着手寫登記表和掃描二維碼。排隊費時，姓名和電話號碼就留在登記板上，任人觀看。

CV-PASS 以一下輕觸取代排隊。場所在入口貼上一個 NFC 標籤。訪客用手機輕觸標籤，應用程式便直接在手機上核實其疫苗通行證，並把今次到訪保留四星期，只記下追蹤接觸者所需的資料。

本項目獲頒 2021 年全北國立大學（JBNU）電腦科學系學生作品比賽銀獎。這個儲存庫以現今的 Android 技術完整重建了這個項目，並附有一個運行同一套規則的瀏覽器示範。

## 重點

- **一觸即登記。** 即使應用程式已關閉，輕觸標籤亦可將其開啟，並以語音和震動確認登記成功。10 分鐘內再次輕觸，會視為同一次到訪。
- **通行證在裝置上讀取。** ML Kit 的韓文模型會在本機讀取 COOV 接種證明截圖。只會保留接種劑次和最後一劑的日期，絕不儲存圖像。
- **規則可靠。** 所有規則都放在一個純 Kotlin 模組內，設有 405 個單元測試，另有 171 個共用測試向量，確保 Kotlin 應用程式與 TypeScript 示範的行為完全一致。
- **預設保障私隱。** 清單中的紀錄會被遮蓋，28 日後刪除，而且不會納入備份。
- **毋須密鑰即可運行。** 應用程式在一部裝置上即可直接使用。國稅廳核實和 Cloud Firestore 可透過設定啟用。

## 瀏覽器示範

[示範](https://jumincho.github.io/covid-pass-nfc/)以韓文或英文帶你走過應用程式的四個步驟，使用的是 `:core` 規則的 TypeScript 移植版本。

| 步驟 | 角色 | 可以嘗試的內容 |
| --- | --- | --- |
| 1. 製作場所標籤 | 東主 | 輸入商業登記號碼，觀看檢查碼的計算過程。查看應用程式寫入的確實 NDEF 位元組，以及能否放入 NTAG213、215 或 216 貼紙。 |
| 2. 個人資料及通行證 | 訪客 | 揀選一份示例接種證明（兩劑、楊森疫苗、加強劑、只接種第一劑、他人的證明），看看解析器讀到甚麼，以及通行證規則如何判定。 |
| 3. 輕觸標籤 | 訪客 | 輕觸後觀看咖啡店場景的反應。試試在 10 分鐘內再次輕觸，或把時鐘撥快一日。 |
| 4. 查閱紀錄 | 檢查員 | 以示範代碼 `0000` 解鎖，按日瀏覽已遮蓋的紀錄。 |

你輸入的任何內容都不會離開頁面。在 Android 版 Chrome 中，示範更可透過 Web NFC 寫入真實的標籤並讀回內容。像素畫只出現在咖啡店場景，用來呈現輕觸這個動作。所有需要閱讀和按下的介面都沿用應用程式本身的 Material 風格，而當系統要求減少動態效果時，場景會保持靜止。

## 截圖

| 角色選擇 | 疫苗通行證 | 登記完成 | NFC 已關閉 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180" alt="角色選擇畫面，顯示訪客的有效通行證及已登記的場所" /> | <img src="docs/screenshots/pass.png" width="180" alt="已核實的疫苗通行證及一項最近的登記紀錄" /> | <img src="docs/screenshots/check-in.png" width="180" alt="已在場所完成登記" /> | <img src="docs/screenshots/check-in-no-nfc.png" width="180" alt="要求開啟 NFC 的登記畫面" /> |
| **場所儀表板** | **檢查員查閱紀錄** | **深色主題** | |
| <img src="docs/screenshots/owner-dashboard.png" width="180" alt="顯示今日訪客人數的場所儀表板" /> | <img src="docs/screenshots/inspector.png" width="180" alt="姓名及電話號碼已遮蓋的檢查員紀錄畫面" /> | <img src="docs/screenshots/pass-dark.png" width="180" alt="深色主題下的疫苗通行證" /> | |

這些畫面是在 GitHub Actions 上由 Robolectric 及 [Roborazzi](https://github.com/takahirom/roborazzi) 以示例數據從 Compose 渲染出來的。以手動方式啟動 Screenshots 工作流程時，會重新生成這些截圖。

## 功能

### 訪客

- **個人資料只須填寫一次。** 姓名及韓國手機號碼，輸入時即時驗證並自動套用格式（`010-1234-5678`）。
- **疫苗通行證。** 以 Android 相片挑選器選取 COOV 接種證明的截圖，毋須儲存空間權限。解析器會找出持有人姓名、接種劑次（`1차/2차/3차 접종`、`추가 접종`）及最後一劑的接種日期。然後由通行證規則得出「有效」「尚未生效（尚餘 n 日）」或「無效」的結果，並列明原因。
- **入場登記。** 在登記畫面開啟時輕觸場所的標籤，或在應用程式關閉時輕觸亦可。系統會以語音讀出「입장이 완료되었습니다」（非韓文裝置則為「Check-in complete」）並震動，確認登記成功。最近的登記紀錄會列於通行證畫面。

### 場所東主

- **商業登記。** 輸入號碼（사업자등록번호）時，系統會即時以檢查碼核對。設定了 API 密鑰後，號碼、代表人姓名及開業日期會經國稅廳核實。如未設定，該場所會標示為「未經國稅廳核實」。
- **寫入標籤。** 會格式化空白標籤，檢查標籤是否可寫入及容量是否足夠，並解釋每種失敗的原因。
- **儀表板。** 顯示今日訪客人數，並即時更新。

### 檢查員

- **訪客紀錄。** 輸入檢查員代碼後，可查閱某場所任何一日的登記紀錄。清單中的姓名及號碼會被遮蓋（`홍*동`、`010-****-5678`），須逐項打開才會顯示。

應用程式會跟隨系統的淺色或深色主題，提供英文及韓文版本，透過標題、即時區域和附有標籤的控制項支援屏幕閱讀器，並為 Android 13 的主題圖示提供單色圖示。

## 運作原理

場所標籤儲存一則 NDEF 訊息，當中包含兩項紀錄。

| 紀錄 | 內容 |
| --- | --- |
| MIME `application/vnd.jumincho.cvpass.venue` | UTF-8 JSON：`{"v":1,"id":"1248100998","name":"카페 전주"}` |
| Android Application Record | `com.jumincho.cvpass`，使 CV-PASS 即使未有運行，亦可在輕觸標籤時開啟 |

`v` 代表有效負載的版本。讀取端遇到較新的版本時，會以清晰的「請更新應用程式」訊息拒絕處理，而不會錯誤解讀。一般的訊息約為 125 位元組，因此較短的場所名稱可放入 NTAG213 貼紙，而應用程式在寫入前亦會檢查每個標籤的容量。

```mermaid
sequenceDiagram
    actor Visitor
    participant Tag as Venue NFC tag
    participant App as CV-PASS app
    participant Core as core: CheckInService
    participant Log as CheckInRepository<br/>(Room or Firestore)

    Visitor->>Tag: Tap phone
    Tag-->>App: NDEF message (reader mode or NDEF_DISCOVERED intent)
    App->>App: VenueTagCodec.decode(payload)
    App->>Core: checkIn(profile, verified pass, venue)
    Core->>Core: PassPolicy.evaluate(record, today)
    Core->>Core: DuplicateCheckInRule (10 minutes)
    Core->>Log: add(check-in)
    Core->>Core: VisitHistory.add(visit)
    Core-->>App: CheckedIn
    App-->>Visitor: "입장이 완료되었습니다" and a vibration
```

通行證規則集中在 [`PassPolicy`](core/src/main/kotlin/com/jumincho/cvpass/core/pass/PassPolicy.kt) 一處。它按照韓國在 2021 年及 2022 年實施的疫苗通行證規則建模。基礎接種（兩劑，或一劑楊森疫苗）由最後一劑接種後 14 日起生效，加強劑則由接種當日起生效。2022 年 1 月推出的 180 日有效期並未納入模型。

## 架構

```mermaid
flowchart LR
    subgraph web ["web/ (browser demo)"]
        Port["TypeScript port<br/>of the :core rules"]
    end
    subgraph spec ["spec/vectors"]
        Vectors["171 shared<br/>test vectors (JSON)"]
    end
    subgraph app [":app (Android)"]
        UI["Compose screens"] --> VM["ViewModels<br/>(StateFlow UI state)"]
        VM --> Adapters["Adapters: NFC reader mode, ML Kit OCR,<br/>speech and vibration, Room, DataStore, Firestore"]
        DI["AppContainer<br/>(manual DI)"] -.-> VM
    end
    subgraph core [":core (pure Kotlin)"]
        Domain["BusinessNumber, PhoneNumber,<br/>CertificateParser, PassPolicy,<br/>VenueTagCodec, Masking"]
        Rules["CheckInService, PassVerifier,<br/>VenueRegistrar, DuplicateCheckInRule,<br/>RetentionPolicy"]
        Ports["Ports: CheckInRepository, VisitHistory,<br/>VisitorStore, VenueStore, BusinessRegistry,<br/>CertificateTextReader"]
    end
    VM --> Rules
    Adapters -. implement .-> Ports
    Vectors -. tested by .-> Domain
    Vectors -. tested by .-> Port
```

- **`:core`** 載有所有重要規則，而且不依賴 Android。它使用在建構時已確保有效的值類別，以密封類型表示結果而非拋出例外，每個流程各有一個用例（`CheckInService`、`PassVerifier`、`VenueRegistrar`），而儲存、文字識別及國稅廳查詢則透過介面進行。
- **`:app`** 是採用類型安全 Navigation 的單一 Activity Compose 應用程式。畫面及其 ViewModel 按角色歸入 `ui/`。每個畫面渲染一個不可變的介面狀態，而 ViewModel 只依賴 `:core` 的類型及小型介面，因此可用偽物件測試。NFC、ML Kit、語音、Room、DataStore 及 Firestore 都藏在輕量適配器之後。
- **依賴注入**以手動方式實現。由 `Application` 持有的 `AppContainer` 一次過建立所有物件。
- **`spec/vectors`** 以純 JSON 記載規則的預期行為，涵蓋商業登記號碼、電話號碼、姓名、資料遮蓋、接種證明、通行證規則、場所標籤及登記時間範圍。`SharedVectorsTest` 用這些檔案測試 Kotlin，而 Vitest 則用同一批檔案測試示範的 TypeScript 移植版本。只在其中一邊改動的規則會令測試失敗。

## 所用技術

| 範疇 | 選用技術 |
| --- | --- |
| 語言及建置 | Kotlin 2.2.21、Gradle 8.14.5（Kotlin DSL 及版本目錄）、Android Gradle Plugin 8.13.2、KSP |
| Android | compileSdk 及 targetSdk 36、minSdk 26、Java 17 位元組碼 |
| 介面 | Jetpack Compose（BOM 2026.06.01）、Material 3、採用類型安全路由的 Navigation Compose |
| 儲存 | Room（訪客紀錄及到訪歷史）、DataStore（個人資料、通行證資料、場所）、可選用的 Cloud Firestore |
| OCR | ML Kit Text Recognition v2，隨應用程式附帶的韓文模型 |
| 網絡 | OkHttp 5、kotlinx.serialization、kotlinx.coroutines |
| 測試 | JUnit 6、kotlin.test、kotlinx-coroutines-test、Turbine、MockWebServer、Robolectric、Roborazzi |
| 網頁示範 | TypeScript、Vite、Vitest、Canvas 2D、Web NFC、Pretendard 及 Galmuri 字型，不使用 UI 框架 |
| CI | GitHub Actions，負責測試、Android lint、除錯版 APK、密鑰掃描、Gradle wrapper 校驗和，以及把示範部署到 GitHub Pages |

確實版本固定於 [`gradle/libs.versions.toml`](gradle/libs.versions.toml) 及 [`web/package.json`](web/package.json)。較新的 AndroidX 版本需要 Android Gradle Plugin 9 及 Gradle 9，因此版本目錄維持在仍可配合 Gradle 8.14 使用的最新一組版本。

## 項目結構

```text
covid-pass-nfc/
├── .github/workflows/     CI、示範部署及截圖工作流程
├── app/                   Android 應用程式（Compose、Room、DataStore、NFC、ML Kit）
│   ├── schemas/           匯出的 Room 數據庫結構
│   └── src/
│       ├── main/          按角色劃分的畫面及 ViewModel、適配器、資源
│       └── test/          ViewModel 測試及 Robolectric 畫面測試
├── core/                  純 Kotlin 規則
│   └── src/
│       ├── main/          business, checkin, inspector, pass, privacy, venue, visitor
│       ├── test/          單元測試及 SharedVectorsTest
│       └── testFixtures/  與 :app 測試共用的記憶體內偽物件
├── spec/vectors/          Kotlin 與 TypeScript 共用的測試向量
├── web/                   瀏覽器示範
│   ├── src/core/          規則的 TypeScript 移植版本
│   ├── src/scene/         在 canvas 上繪畫的像素咖啡店場景
│   ├── src/ui/            示範的四個步驟
│   └── test/              Vitest 測試套件，包括共用向量
├── docs/
│   ├── assets/            README 動畫
│   ├── screenshots/       由 Roborazzi 在 CI 上渲染的畫面
│   └── presentation.pptx  2021 年比賽簡報投影片
├── firebase/              Firestore 規則示例
└── gradle/                版本目錄及 wrapper
```

## 開始使用

### Android 應用程式

需要 JDK 17 或以上版本，以及已安裝平台 36 的 Android SDK（較新版本的 Android Studio 會一併安裝兩者）。入場登記及寫入標籤需要一部支援 NFC、運行 Android 8.0 或以上版本的手機。在沒有 NFC 的手機上，應用程式仍可安裝，並會說明這項限制。

```bash
./gradlew :app:assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
./gradlew :app:installDebug    # 需先連接裝置
```

毋須任何設定，全部功能在一部裝置上即可運作。以任何檢查碼有效的號碼（例如 `123-45-67891`）登記場所、寫入標籤、設定訪客資料、核實接種證明截圖、輕觸標籤，然後在檢查員模式下查閱今次到訪。

### 網頁示範

需要 Node.js 22 或以上版本。

```bash
cd web
npm ci
npm run dev     # http://localhost:5173
npm test        # Vitest，包括共用向量
npm run build   # 在 web/dist 生成靜態網站
```

### 可選設定

可在項目根目錄的 `local.properties` 加入以下任何一個鍵，該檔案已被 git 忽略。同名的環境變數亦同樣適用，在 CI 上使用十分方便。

| 鍵 | 啟用的功能 | 未設定時 |
| --- | --- | --- |
| `BUSINESS_API_KEY` | 經國稅廳核實商業登記資料。請使用 data.go.kr 上「국세청_사업자등록정보 진위확인 및 상태조회 서비스」的服務密鑰。編碼及解碼兩種版本均可使用。 | 只會核對檢查碼，而場所會顯示為「未經國稅廳核實」。 |
| `INSPECTOR_PIN` | 檢查員代碼。 | 除錯版本使用 `0000`，正式版本會停用檢查員模式。 |
| `FIREBASE_PROJECT_ID`、`FIREBASE_APPLICATION_ID`、`FIREBASE_API_KEY` | 以 Cloud Firestore 作為共用的訪客紀錄。請從 Firebase 項目的 Android 應用程式設定中取得這些值。由於應用程式以 `FirebaseOptions` 初始化 Firebase，因此毋須 `google-services.json`。 | 登記紀錄會保留在裝置上的 Room 數據庫。三個鍵必須全部設定。 |

使用 Firestore 時，登記紀錄會儲存在 `venues/{businessNumber}/checkins/{id}`，欄位包括 `visitorName`、`phone`、`venueName`、`checkedInAt`、`date`（`yyyy-MM-dd`，用於按日查詢）及 `expireAt`。應用程式沒有實現 Firebase Authentication，因此只能配合容許未經驗證存取的規則使用。這用於即棄的測試項目尚可，但不適用於真實資料。[`firebase/firestore.rules`](firebase/firestore.rules) 展示了正式環境所需的規則：已登入的訪客只能追加格式正確的紀錄，檢查員以可信伺服器設定的自訂聲明識別，不容許客戶端更新或刪除，並對 `expireAt` 設定 TTL 政策。

## 測試

```bash
./gradlew :core:test                 # 規則、解析器、編解碼器、NTS 客戶端、共用向量
./gradlew :app:testDebugUnitTest     # 使用記憶體內偽物件的 ViewModel 測試、Robolectric 畫面測試
./gradlew :app:lintDebug             # Android lint，警告視作錯誤
./gradlew :app:recordRoborazziDebug  # 重新生成 docs/screenshots
cd web && npm test                   # 以同一批向量測試示範的規則
```

- **`:core`** 有 405 個測試，涵蓋商業登記號碼的檢查碼演算、電話號碼及姓名驗證、資料遮蓋、接種證明解析器（大量含雜訊及混合日期格式的合成 OCR 文字）、通行證規則的邊界情況、標籤編解碼器、重複登記及保留期規則、包括儲存失敗情況在內的三個用例、以 MockWebServer 測試的 NTS 客戶端，以及 171 個共用向量。
- **`:app`** 為每個 ViewModel 編寫了 JVM 測試，另有 Robolectric 測試以示例數據渲染五個畫面。以 `recordRoborazziDebug` 執行時，同一批測試會生成上方的截圖。
- **`web/`** 有 189 個 Vitest 測試，大部分是共用向量。
- 每次推送及拉取請求時，CI 都會執行 Android 測試、lint 及除錯版建置。每當示範或向量有改動，亦會執行示範的測試及建置。

Room、DataStore、NFC、ML Kit、語音及 Firestore 的適配器只是平台 API 的輕量封裝，本身並沒有測試。本應用程式仍未在實體裝置上配合 NFC 標籤進行端對端測試。

## 私隱與安全

- **接種證明只會留在裝置上。** OCR 在本機執行，圖像及其文字在解析後即會棄置。只會儲存已接種劑數、基礎接種所需劑數、最後一劑的接種日期及核實時間。
- **盡量減少紀錄。** 一項登記紀錄只包含訪客的姓名、電話號碼、場所及時間，正是追蹤接觸者所需的資料。檢查員看到的清單會遮蓋姓名及號碼，直至打開某個項目為止。
- **四星期後刪除。** 2021 年韓國的指引是入場紀錄須於四星期後銷毀。應用程式每次啟動時都會刪除超過 28 日的登記紀錄及到訪紀錄。使用 Firestore 時，`expireAt` 供伺服器端的 TTL 政策使用。
- **不備份個人資料。** 應用程式數據的雲端備份及裝置之間的轉移均已停用。
- **檢查員代碼只是示範用的關卡，並非存取控制。** 代碼編譯在應用程式之內，可被提取出來，APK 內的任何 API 密鑰亦然。真正部署時，應在伺服器上驗證檢查員身份、把國稅廳密鑰放在後端，並依靠 Firestore 規則、Authentication 及 App Check。
- **OCR 並不等於證明。** 讀取截圖無法識別經修改的圖像，而 COOV 應用程式本身的二維碼驗證亦未有實現。通行證檢查只是展示流程，並非可信的憑證核實。

## 獎項與團隊

CV-PASS 是全北國立大學（JBNU）的團隊項目。本項目於 2021 年 11 月 26 日獲頒 **2021 年全北國立大學（JBNU）電腦科學系學生作品比賽銀獎**。

| 角色 | 姓名 | 負責範疇 |
| --- | --- | --- |
| 組長 | Lee Jeonghwan | 開發及設計 |
| 組員 | Kim Yeonho | 開發及設計 |
| 組員 | Jeong Jaeyoung | 開發及設計 |
| 組員 | Cho Jumin | 簡報及設計 |

- 比賽簡報：[2021 年全北國立大學（JBNU）電腦科學系學生作品比賽（YouTube）](https://www.youtube.com/watch?v=LHE4dr8aTKQ&list=PLFAjt9goCKzyHfSKoV9AnDuxl1U9w1mLL&index=13)
- 投影片：[`docs/presentation.pptx`](docs/presentation.pptx)

## 授權

源代碼以 [MIT 授權條款](LICENSE)發布。`docs/presentation.pptx` 的簡報投影片仍由團隊共同擁有。示範使用了 Pretendard 及 Galmuri 字型，兩者均採用 SIL Open Font License，授權文件位於 [`web/public/licenses`](web/public/licenses)。

## 鳴謝

本項目 2026 年 12 月的重製（包括示範頁面和這些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
