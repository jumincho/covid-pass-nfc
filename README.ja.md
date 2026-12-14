<div align="center">

🇺🇸 [English](README.md) | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 **日本語**

<img src="app/src/main/ic_main-playstore.png" alt="CV-PASS のロゴ" width="96" />

# CV-PASS

**店舗の NFC タグにタッチして、自分のスマートフォンで確認したワクチンパスを見せれば入場完了です。**

[![Live demo](https://img.shields.io/badge/demo-try%20it%20in%20the%20browser-2B57D6)](https://jumincho.github.io/covid-pass-nfc/)
[![CI](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Award](https://img.shields.io/badge/2021%20JBNU%20CS%20Project%20Competition-Silver-silver)

<a href="https://jumincho.github.io/covid-pass-nfc/">
  <img src="docs/assets/demo-en.gif" width="640" alt="全州の韓屋カフェを描いたピクセルアート。来店者が入口まで歩いてきてドア横の NFC タグにタッチすると、「Checked in」の吹き出しが表示されます。" />
</a>

**[ブラウザでデモを試す](https://jumincho.github.io/covid-pass-nfc/)**

</div>

## 開発の背景

2021年、韓国ではすべての店舗が接触者追跡のために入場記録を残さなければならず、11月からは来店者がワクチン接種を証明することも求められました。入口では、それは手書きの名簿と QR コードの読み取りを意味していました。列はなかなか進まず、氏名や電話番号は誰でも見られる名簿に残ったままでした。

CV-PASS は、その行列を1回のタッチに置き換えます。店舗は入口に NFC タグを貼ります。来店者がタグにタッチすると、アプリはスマートフォン上でワクチンパスを確認し、接触者追跡に必要な情報だけで来店を4週間記録します。

このプロジェクトは、2021年全北大学校（JBNU）コンピュータサイエンス学生作品コンテストで銀賞を受賞しました。このリポジトリは、それを現在の Android 技術で全面的に作り直したもので、同じルールで動くブラウザ版のデモも備えています。

## 特長

- **ワンタップでチェックイン。** アプリを閉じていてもタグからアプリが開き、音声とバイブレーションでチェックインを知らせます。10分以内にもう一度タッチしても、同じ来店として扱います。
- **パスは端末上で読み取り。** ML Kit の韓国語モデルが COOV の接種証明書のスクリーンショットを端末内で読み取ります。保存するのは接種回数と最終接種日だけで、画像は決して保存しません。
- **信頼できるルール。** ルールはすべて純粋な Kotlin のモジュールにまとまっていて、405個の単体テストがあります。さらに171個の共有テストベクターによって、Kotlin のアプリと TypeScript のデモの動作が完全に一致するようにしています。
- **最初からプライバシーを保護。** 記録は一覧ではマスクされ、28日後に削除され、バックアップの対象外です。
- **キーなしで動作。** アプリは1台の端末でそのまま動きます。国税庁による確認と Cloud Firestore は設定で有効にします。

## ブラウザ版のデモ

[デモ](https://jumincho.github.io/covid-pass-nfc/)では、`:core` のルールを TypeScript に移植したものを使い、アプリの4つのステップを韓国語または英語でひととおり体験できます。

| ステップ | 役割 | 試せること |
| --- | --- | --- |
| 1. 店舗タグを作る | オーナー | 事業者登録番号を入力して、チェックディジットが計算される様子を見られます。アプリが書き込む NDEF のバイト列そのものと、それが NTAG213、215、216 のシールに収まるかどうかも確認できます。 |
| 2. 個人情報とパス | 来店者 | サンプルの接種証明書（2回接種、ヤンセン、追加接種、1回目のみ、他人の証明書）を選んで、パーサーが何を読み取り、パスのポリシーがどう判定するかを確認できます。 |
| 3. タグにタッチ | 来店者 | タッチしてカフェのシーンの反応を見られます。10分以内にもう一度タッチしたり、時計を1日進めたりもできます。 |
| 4. 記録を照会 | 調査員 | デモ用のコード `0000` でロックを解除し、マスクされた記録を日付ごとに閲覧できます。 |

入力した内容がページの外に送られることはありません。Android の Chrome では、Web NFC を使って本物のタグに書き込み、読み戻すこともできます。ピクセルアートが登場するのはカフェのシーンだけで、タッチする瞬間そのものを表現しています。読んだり押したりする部分はすべてアプリと同じ Material のデザインで、システムで動きを減らす設定にしているとシーンは静止したままになります。

## スクリーンショット

| 役割の選択 | ワクチンパス | チェックイン完了 | NFC がオフ |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180" alt="来店者の有効なパスと登録済みの店舗が表示された役割の選択画面" /> | <img src="docs/screenshots/pass.png" width="180" alt="直近のチェックインが表示された確認済みのワクチンパス" /> | <img src="docs/screenshots/check-in.png" width="180" alt="店舗でのチェックイン完了" /> | <img src="docs/screenshots/check-in-no-nfc.png" width="180" alt="NFC をオンにするよう求めるチェックイン画面" /> |
| **店舗ダッシュボード** | **調査員用の来店記録** | **ダークテーマ** | |
| <img src="docs/screenshots/owner-dashboard.png" width="180" alt="今日の来店者数を表示した店舗ダッシュボード" /> | <img src="docs/screenshots/inspector.png" width="180" alt="氏名と電話番号がマスクされた調査員用の来店記録" /> | <img src="docs/screenshots/pass-dark.png" width="180" alt="ダークテーマのワクチンパス" /> | |

これらの画面は、GitHub Actions 上で Robolectric と [Roborazzi](https://github.com/takahirom/roborazzi) がサンプルデータを使って Compose からレンダリングしたものです。Screenshots ワークフローを手動で開始すると撮り直されます。

## 機能

### 来店者

- **個人情報の入力は一度だけ。** 氏名と韓国の携帯電話番号です。入力と同時に検証され、書式が整えられます（`010-1234-5678`）。
- **ワクチンパス。** Android の写真選択ツールで COOV の接種証明書のスクリーンショットを選びます。ストレージの権限は必要ありません。パーサーが接種者の氏名、接種回数（`1차/2차/3차 접종`、`추가 접종`）、最終接種日を見つけ出し、続いてパスのポリシーが「有効」「まだ有効ではない（あと n 日）」「無効」のいずれかを理由とともに判定します。
- **チェックイン。** チェックイン画面を開いた状態でも、アプリを閉じたままでも、店舗のタグにタッチすればチェックインできます。「입장이 완료되었습니다」という音声（韓国語以外の端末では「Check-in complete」）とバイブレーションで完了を知らせます。最近のチェックインはパスの画面に一覧表示されます。

### 店舗オーナー

- **事業者登録。** 番号（사업자등록번호）は入力中にチェックディジットで検証します。API キーがあれば、番号、代表者名、開業日を国税庁に照会して確認します。キーがない場合、その店舗は「国税庁で未確認」と表示されます。
- **タグの書き込み。** 空のタグはフォーマットし、タグが書き込み可能か、容量が足りるかを確認して、失敗したときはそれぞれの原因を説明します。
- **ダッシュボード。** 今日の来店者数をリアルタイムで表示します。

### 調査員

- **来店記録。** 調査員コードを入力すると、店舗の任意の日のチェックインを照会できます。一覧では氏名と番号がマスクされ（`홍*동`、`010-****-5678`）、1件ずつ開いたときにだけ表示されます。

アプリはシステムのライトテーマまたはダークテーマに従い、英語と韓国語に対応しています。見出し、ライブリージョン、ラベル付きのコントロールによってスクリーンリーダーをサポートし、Android 13 のテーマアイコン用にモノクロのアイコンも用意しています。

## 仕組み

店舗タグには、2つのレコードからなる NDEF メッセージが格納されています。

| レコード | 内容 |
| --- | --- |
| MIME `application/vnd.jumincho.cvpass.venue` | UTF-8 の JSON：`{"v":1,"id":"1248100998","name":"카페 전주"}` |
| Android Application Record | `com.jumincho.cvpass`。CV-PASS が起動していなくても、タッチすればアプリが開きます |

`v` はペイロードのバージョンを表します。読み取る側は、新しいバージョンを読み違えるのではなく、「アプリを更新してください」という明確なメッセージを出して拒否します。一般的なメッセージは約125バイトなので、短い店舗名なら NTAG213 のシールに収まります。アプリは書き込む前に、どのタグについても容量を確認します。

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

パスのポリシーは [`PassPolicy`](core/src/main/kotlin/com/jumincho/cvpass/core/pass/PassPolicy.kt) の1か所にまとまっています。これは2021年から2022年にかけて適用された韓国のワクチンパス制度をモデル化したものです。初回接種（2回、またはヤンセン製ワクチンなら1回）は最終接種日の14日後から、追加接種は接種当日から有効になります。2022年1月に導入された180日の有効期限はモデル化していません。

## アーキテクチャ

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

- **`:core`** には重要なルールがすべて入っており、Android には依存しません。生成された時点で有効であることが保証される値クラス、例外の代わりに使う sealed 型の結果、フローごとに1つずつあるユースケース（`CheckInService`、`PassVerifier`、`VenueRegistrar`）、そしてストレージ、テキスト認識、国税庁への照会のためのインターフェースで構成されています。
- **`:app`** は、型安全な Navigation を使うシングルアクティビティの Compose アプリです。画面とその ViewModel は `ui/` の下に役割ごとにまとめています。各画面は1つのイミュータブルな UI 状態を描画し、ViewModel は `:core` の型と小さなインターフェースだけに依存するので、フェイクを使ってテストできます。NFC、ML Kit、音声、Room、DataStore、Firestore は薄いアダプターの背後に置いています。
- **依存性の注入**は手動です。`Application` が保持する `AppContainer` が、すべてを一度だけ組み立てます。
- **`spec/vectors`** には、ルールの期待される動作をプレーンな JSON で記述しています。対象は事業者登録番号、電話番号、氏名、マスキング、接種証明書、パスのポリシー、店舗タグ、チェックインの時間枠です。`SharedVectorsTest` がこれを Kotlin に対して実行し、Vitest が同じファイルをデモの TypeScript 版に対して実行します。片方だけでルールを変えると、テストが失敗します。

## 技術スタック

| 分野 | 採用技術 |
| --- | --- |
| 言語とビルド | Kotlin 2.2.21、Gradle 8.14.5（Kotlin DSL とバージョンカタログ）、Android Gradle Plugin 8.13.2、KSP |
| Android | compileSdk と targetSdk 36、minSdk 26、Java 17 バイトコード |
| UI | Jetpack Compose（BOM 2026.06.01）、Material 3、型安全なルートを使う Navigation Compose |
| ストレージ | Room（来店記録と履歴）、DataStore（プロフィール、パスの情報、店舗）、オプションで Cloud Firestore |
| OCR | ML Kit Text Recognition v2、アプリに同梱した韓国語モデル |
| ネットワーク | OkHttp 5、kotlinx.serialization、kotlinx.coroutines |
| テスト | JUnit 6、kotlin.test、kotlinx-coroutines-test、Turbine、MockWebServer、Robolectric、Roborazzi |
| Web デモ | TypeScript、Vite、Vitest、Canvas 2D、Web NFC、Pretendard と Galmuri のフォント、UI フレームワークは不使用 |
| CI | GitHub Actions で、テスト、Android lint、デバッグ APK、シークレットスキャン、Gradle wrapper のチェックサム、GitHub Pages へのデモのデプロイを実行 |

正確なバージョンは [`gradle/libs.versions.toml`](gradle/libs.versions.toml) と [`web/package.json`](web/package.json) で固定しています。新しい AndroidX のリリースは Android Gradle Plugin 9 と Gradle 9 を必要とするため、バージョンカタログは Gradle 8.14 で動作する最新の組み合わせにとどめています。

## プロジェクト構成

```text
covid-pass-nfc/
├── .github/workflows/     CI、デモのデプロイ、スクリーンショットのワークフロー
├── app/                   Android アプリ（Compose、Room、DataStore、NFC、ML Kit）
│   ├── schemas/           エクスポートした Room スキーマ
│   └── src/
│       ├── main/          役割ごとの画面と ViewModel、アダプター、リソース
│       └── test/          ViewModel のテストと Robolectric の画面テスト
├── core/                  純粋な Kotlin のルール
│   └── src/
│       ├── main/          business, checkin, inspector, pass, privacy, venue, visitor
│       ├── test/          単体テストと SharedVectorsTest
│       └── testFixtures/  :app のテストと共有するインメモリのフェイク
├── spec/vectors/          Kotlin と TypeScript で共有するテストベクター
├── web/                   ブラウザ版のデモ
│   ├── src/core/          ルールの TypeScript 版
│   ├── src/scene/         canvas に描くピクセルのカフェのシーン
│   ├── src/ui/            デモの4つのステップ
│   └── test/              共有ベクターを含む Vitest のテストスイート
├── docs/
│   ├── assets/            README のアニメーション
│   ├── screenshots/       CI 上で Roborazzi がレンダリングした画面
│   └── presentation.pptx  2021年のコンテストのスライド
├── firebase/              Firestore のルールの例
└── gradle/                バージョンカタログと wrapper
```

## 始め方

### Android アプリ

JDK 17 以降と、プラットフォーム 36 を含む Android SDK が必要です（最近の Android Studio なら両方がインストールされます）。チェックインとタグの書き込みには、Android 8.0 以降で動作する NFC 対応のスマートフォンが必要です。NFC のないスマートフォンでもアプリはインストールでき、その制約を説明します。

```bash
./gradlew :app:assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
./gradlew :app:installDebug    # 端末を接続した状態で
```

設定をしなくても、1台の端末ですべての機能が動作します。チェックディジットが正しい任意の番号（例：`123-45-67891`）で店舗を登録し、タグに書き込み、来店者の情報を設定し、接種証明書のスクリーンショットを確認してから、タグにタッチし、調査員モードでその来店を照会してください。

### Web デモ

Node.js 22 以降が必要です。

```bash
cd web
npm ci
npm run dev     # http://localhost:5173
npm test        # 共有ベクターを含む Vitest
npm run build   # web/dist に静的サイトを生成
```

### オプションの設定

プロジェクトのルートにある `local.properties` に、次のキーを必要に応じて追加します。このファイルは git の管理対象外です。同じ名前の環境変数でも動作するため、CI では便利です。

| キー | 有効になる機能 | 設定しない場合 |
| --- | --- | --- |
| `BUSINESS_API_KEY` | 国税庁による事業者登録の確認。data.go.kr の「국세청_사업자등록정보 진위확인 및 상태조회 서비스」のサービスキーを使います。エンコード済みとデコード済みのどちらのキーでも動作します。 | チェックディジットだけを検証し、店舗は「国税庁で未確認」と表示されます。 |
| `INSPECTOR_PIN` | 調査員コード。 | デバッグビルドでは `0000` を使い、リリースビルドでは調査員モードが無効になります。 |
| `FIREBASE_PROJECT_ID`、`FIREBASE_APPLICATION_ID`、`FIREBASE_API_KEY` | 共有の来店記録としての Cloud Firestore。値は Firebase プロジェクトの Android アプリの設定から取得します。アプリは `FirebaseOptions` で Firebase を初期化するため、`google-services.json` は不要です。 | チェックインは端末上の Room データベースに保存されます。3つのキーをすべて設定する必要があります。 |

Firestore を使う場合、チェックインは `venues/{businessNumber}/checkins/{id}` に、`visitorName`、`phone`、`venueName`、`checkedInAt`、`date`（`yyyy-MM-dd`、日ごとの照会用）、`expireAt` のフィールドで保存されます。アプリは Firebase Authentication を実装していないため、認証なしのアクセスを許可するルールでしか動作しません。使い捨てのテスト用プロジェクトなら問題ありませんが、実際のデータには向きません。[`firebase/firestore.rules`](firebase/firestore.rules) は、本番環境で必要になるものを示しています。サインインした来店者は正しい形式のエントリを追加することしかできず、調査員は信頼できるサーバーが設定するカスタムクレームで識別され、クライアントからの更新や削除はできず、`expireAt` には TTL ポリシーを設定します。

## テスト

```bash
./gradlew :core:test                 # ルール、パーサー、コーデック、NTS クライアント、共有ベクター
./gradlew :app:testDebugUnitTest     # インメモリのフェイクを使う ViewModel テスト、Robolectric の画面テスト
./gradlew :app:lintDebug             # Android lint（警告もエラーとして扱う）
./gradlew :app:recordRoborazziDebug  # docs/screenshots を撮り直す
cd web && npm test                   # 同じベクターでデモのルールをテスト
```

- **`:core`** には405個のテストがあります。対象は事業者登録番号のチェックサム、電話番号と氏名の検証、マスキング、ノイズやさまざまな日付形式が混ざった多数の合成 OCR テキストを使う接種証明書のパーサー、パスのポリシーの境界条件、タグのコーデック、重複チェックインと保存期間のルール、保存の失敗を含む3つのユースケース、MockWebServer を相手にした NTS クライアント、そして171個の共有ベクターです。
- **`:app`** には、すべての ViewModel に対する JVM のテストと、サンプルデータで5つの画面を描画する Robolectric のテストがあります。`recordRoborazziDebug` で実行すると、同じテストで上のスクリーンショットを撮影します。
- **`web/`** には189個の Vitest のテストがあり、その大半は共有ベクターです。
- CI は、プッシュとプルリクエストのたびに Android のテスト、lint、デバッグビルドを実行します。デモやベクターが変わったときは、デモのテストとビルドも実行します。

Room、DataStore、NFC、ML Kit、音声、Firestore のアダプターはプラットフォーム API の薄いラッパーで、それ自体のテストはありません。NFC タグを使った実機でのエンドツーエンドの動作確認は、まだ行っていません。

## プライバシーとセキュリティ

- **接種証明書は端末の外に出ません。** OCR は端末上で実行され、画像とそのテキストは解析後に破棄されます。保存するのは、接種回数、初回接種に必要な回数、最終接種日、確認日時だけです。
- **最小限の記録。** チェックインに含まれるのは、来店者の氏名、電話番号、店舗、時刻だけで、接触者追跡に必要な情報に限られます。調査員向けの一覧では、項目を開くまで氏名と番号をマスクします。
- **4週間で削除。** 2021年の韓国のガイドラインでは、入場記録は4週間後に破棄することになっていました。アプリは起動するたびに、28日より古いチェックインと来店履歴を削除します。Firestore を使う場合、`expireAt` はサーバー側の TTL ポリシーのためのものです。
- **個人データはバックアップしません。** アプリのデータについては、クラウドバックアップと端末間の転送を無効にしています。
- **調査員コードはデモ用のゲートであり、アクセス制御ではありません。** コードはアプリに組み込まれてコンパイルされるため、APK に含まれるあらゆる API キーと同様に抽出できます。実運用では、サーバー側で調査員を認証し、国税庁のキーはバックエンドに置き、Firestore のルール、Authentication、App Check に頼ることになります。
- **OCR は証明になりません。** スクリーンショットを読み取るだけでは、編集された画像を見抜けません。また、COOV アプリ自体の QR 検証は実装していません。パスの確認は流れを示すものであり、信頼できる資格情報の確認ではありません。

## 受賞とチーム

CV-PASS は全北大学校（JBNU）のチームプロジェクトです。2021年11月26日に、**2021年全北大学校（JBNU）コンピュータサイエンス学生作品コンテストの銀賞**を受賞しました。

| 役割 | 氏名 | 担当 |
| --- | --- | --- |
| リーダー | Lee Jeonghwan | 開発とデザイン |
| メンバー | Kim Yeonho | 開発とデザイン |
| メンバー | Jeong Jaeyoung | 開発とデザイン |
| メンバー | Cho Jumin | 発表とデザイン |

- コンテストでの発表：[2021年全北大学校（JBNU）コンピュータサイエンス学生作品コンテスト（YouTube）](https://www.youtube.com/watch?v=LHE4dr8aTKQ&list=PLFAjt9goCKzyHfSKoV9AnDuxl1U9w1mLL&index=13)
- スライド：[`docs/presentation.pptx`](docs/presentation.pptx)

## ライセンス

ソースコードは [MIT ライセンス](LICENSE)で公開しています。`docs/presentation.pptx` の発表スライドは引き続きチームの共同所有です。デモでは SIL Open Font License の Pretendard と Galmuri のフォントを使っており、それぞれのライセンスは [`web/public/licenses`](web/public/licenses) にあります。

## クレジット

2026 年 12 月のリメイク（デモページとこれらの README を含む）は Claude が Claude Duet で行い、[Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer) を利用しました。
