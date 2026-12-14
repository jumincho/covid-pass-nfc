<div align="center">

🇺🇸 [English](README.md) | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 **简体中文** | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 [日本語](README.ja.md)

<img src="app/src/main/ic_main-playstore.png" alt="CV-PASS 标志" width="96" />

# CV-PASS

**触碰场所的 NFC 标签，出示在自己手机上核验过的疫苗通行证，即可入场。**

[![Live demo](https://img.shields.io/badge/demo-try%20it%20in%20the%20browser-2B57D6)](https://jumincho.github.io/covid-pass-nfc/)
[![CI](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Award](https://img.shields.io/badge/2021%20JBNU%20CS%20Project%20Competition-Silver-silver)

<a href="https://jumincho.github.io/covid-pass-nfc/">
  <img src="docs/assets/demo-en.gif" width="640" alt="全州一家韩屋咖啡馆的像素画。一位访客走到门口，触碰门边的 NFC 标签，随即弹出“Checked in”气泡。" />
</a>

**[在浏览器中试用演示](https://jumincho.github.io/covid-pass-nfc/)**

</div>

## 为什么要做这个项目

2021 年，韩国的每个场所都必须为流行病学调查保留出入登记记录，从 11 月起访客还必须证明自己已接种疫苗。在门口，这意味着手写签到表和扫描二维码。排队缓慢，姓名和电话号码就留在登记板上，谁都能看到。

CV-PASS 用一次触碰取代了排队。场所在入口处贴上一个 NFC 标签。访客用手机触碰标签，应用直接在手机上检查其疫苗通行证，并把这次到访记录四周，只保留流调人员需要的信息。

本项目获得了 2021 年全北国立大学（JBNU）计算机系学生作品竞赛银奖。这个仓库用当今的 Android 技术栈对它进行了完整重建，并附带一个运行同一套规则的浏览器演示。

## 亮点

- **一触即签到。** 即使应用处于关闭状态，触碰标签也能将其打开，并以语音播报和振动确认签到。10 分钟内再次触碰视为同一次到访。
- **通行证在设备上读取。** ML Kit 的韩语模型在本地读取 COOV 接种证明截图。只保留接种剂次和最后一剂的日期，绝不保存图片。
- **规则值得信赖。** 所有规则都位于一个纯 Kotlin 模块中，有 405 个单元测试，另有 171 个共享测试向量确保 Kotlin 应用与 TypeScript 演示的行为完全一致。
- **默认保护隐私。** 列表中的记录经过脱敏处理，28 天后删除，并且不纳入备份。
- **无需密钥即可运行。** 应用开箱即可在单台设备上使用。国税厅核验和 Cloud Firestore 通过配置启用。

## 浏览器演示

[演示](https://jumincho.github.io/covid-pass-nfc/)以韩语或英语带你走完应用的四个步骤，使用的是 `:core` 规则的 TypeScript 移植版。

| 步骤 | 角色 | 可以尝试的内容 |
| --- | --- | --- |
| 1. 制作场所标签 | 经营者 | 输入营业登记号码，观察校验位的计算过程。查看应用写入的精确 NDEF 字节，以及它们能否放进 NTAG213、215 或 216 贴纸。 |
| 2. 个人信息和通行证 | 访客 | 选择一份示例接种证明（两剂、杨森疫苗、加强针、仅第一剂、他人的证明），看看解析器读到了什么，通行证规则又如何判定。 |
| 3. 触碰标签 | 访客 | 触碰后观察咖啡馆场景的反应。试试在 10 分钟内再次触碰，或者把时钟往后拨一天。 |
| 4. 查询记录 | 检查员 | 用演示代码 `0000` 解锁，按天浏览脱敏后的记录。 |

你输入的任何内容都不会离开页面。在 Android 版 Chrome 中，演示还可以通过 Web NFC 写入真实的标签并读回内容。像素画只出现在咖啡馆场景里，用来表现触碰这个动作。所有需要阅读和点按的界面都沿用应用本身的 Material 风格，当系统要求减少动态效果时，场景会保持静止。

## 截图

| 角色选择 | 疫苗通行证 | 签到完成 | NFC 已关闭 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180" alt="角色选择页面，显示访客的有效通行证和已登记的场所" /> | <img src="docs/screenshots/pass.png" width="180" alt="已验证的疫苗通行证及一条最近的签到记录" /> | <img src="docs/screenshots/check-in.png" width="180" alt="在场所签到完成" /> | <img src="docs/screenshots/check-in-no-nfc.png" width="180" alt="提示开启 NFC 的签到页面" /> |
| **场所仪表盘** | **检查员记录查询** | **深色主题** | |
| <img src="docs/screenshots/owner-dashboard.png" width="180" alt="显示今日访客人数的场所仪表盘" /> | <img src="docs/screenshots/inspector.png" width="180" alt="姓名和电话号码已脱敏的检查员记录查询页面" /> | <img src="docs/screenshots/pass-dark.png" width="180" alt="深色主题下的疫苗通行证" /> | |

这些页面由 Robolectric 和 [Roborazzi](https://github.com/takahirom/roborazzi) 在 GitHub Actions 上使用示例数据从 Compose 渲染生成。手动启动 Screenshots 工作流时会重新生成它们。

## 功能

### 访客

- **个人信息只需填写一次。** 姓名和韩国手机号码，输入时即时校验并自动格式化（`010-1234-5678`）。
- **疫苗通行证。** 通过 Android 照片选择器选取 COOV 接种证明的截图，无需存储权限。解析器从中找出持有人姓名、接种剂次（`1차/2차/3차 접종`、`추가 접종`）和最后一剂的接种日期。随后由通行证规则给出“有效”“尚未生效（还剩 n 天）”或“无效”的结论，并说明原因。
- **签到。** 在签到页面打开时触碰场所的标签，或者在应用关闭时触碰也可以。语音播报“입장이 완료되었습니다”（非韩语设备上为“Check-in complete”）并伴随振动，以确认签到成功。最近的签到记录会列在通行证页面上。

### 场所经营者

- **营业登记。** 输入号码（사업자등록번호）时即按其校验位进行检查。配置 API 密钥后，号码、代表人姓名和开业日期会经国税厅核验。未配置时，该场所会被标注为“未经国税厅核验”。
- **写入标签。** 会格式化空白标签，检查标签是否可写、容量是否足够，并说明每种失败的原因。
- **仪表盘。** 显示今日访客人数，并实时更新。

### 检查员

- **访客记录。** 输入检查员代码后，可以查询某个场所任意一天的签到记录。列表中的姓名和号码经过脱敏处理（`홍*동`、`010-****-5678`），需要逐条打开才会显示。

应用跟随系统的浅色或深色主题，提供英文和韩文两种语言，通过标题、实时区域和带标签的控件支持屏幕阅读器，并为 Android 13 的主题图标提供了单色图标。

## 工作原理

场所标签中存有一条 NDEF 消息，包含两条记录。

| 记录 | 内容 |
| --- | --- |
| MIME `application/vnd.jumincho.cvpass.venue` | UTF-8 JSON：`{"v":1,"id":"1248100998","name":"카페 전주"}` |
| Android Application Record | `com.jumincho.cvpass`，这样即使 CV-PASS 没有在运行，触碰标签也能将其打开 |

`v` 表示载荷的版本。读取方遇到更新的版本时，会以明确的“请更新应用”提示拒绝读取，而不会误读。一条典型的消息约为 125 字节，因此较短的场所名称可以写入 NTAG213 贴纸，应用在写入前也会检查每个标签的容量。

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

通行证规则集中在一处，即 [`PassPolicy`](core/src/main/kotlin/com/jumincho/cvpass/core/pass/PassPolicy.kt)。它按照韩国在 2021 年和 2022 年实行的疫苗通行证规则建模。基础免疫（两剂，或一剂杨森疫苗）自最后一剂接种 14 天后起生效，加强针则自接种当天起生效。2022 年 1 月引入的 180 天有效期未纳入模型。

## 架构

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

- **`:core`** 包含所有关键规则，且不依赖 Android。它使用在构造时即保证合法的值类，用密封类型表示结果而不是抛出异常，每个流程各有一个用例（`CheckInService`、`PassVerifier`、`VenueRegistrar`），存储、文字识别和国税厅查询则通过接口完成。
- **`:app`** 是一个单 Activity 的 Compose 应用，使用类型安全的 Navigation。页面及其 ViewModel 按角色归入 `ui/`。每个页面渲染一个不可变的界面状态，ViewModel 只依赖 `:core` 中的类型和小型接口，因此可以借助伪对象进行测试。NFC、ML Kit、语音、Room、DataStore 和 Firestore 都隐藏在轻量适配器之后。
- **依赖注入**采用手动方式。由 `Application` 持有的 `AppContainer` 一次性构建所有对象。
- **`spec/vectors`** 以纯 JSON 记录规则的预期行为，涵盖营业登记号码、电话号码、姓名、脱敏、接种证明、通行证规则、场所标签和签到时间窗口。`SharedVectorsTest` 用它们测试 Kotlin 代码，Vitest 则用同样的文件测试演示的 TypeScript 移植版。只在一侧修改的规则会导致测试失败。

## 技术栈

| 类别 | 选型 |
| --- | --- |
| 语言与构建 | Kotlin 2.2.21、Gradle 8.14.5（Kotlin DSL 和版本目录）、Android Gradle Plugin 8.13.2、KSP |
| Android | compileSdk 和 targetSdk 36、minSdk 26、Java 17 字节码 |
| 界面 | Jetpack Compose（BOM 2026.06.01）、Material 3、使用类型安全路由的 Navigation Compose |
| 存储 | Room（访客记录和到访历史）、DataStore（个人资料、通行证信息、场所）、可选的 Cloud Firestore |
| OCR | ML Kit Text Recognition v2，随应用打包的韩语模型 |
| 网络 | OkHttp 5、kotlinx.serialization、kotlinx.coroutines |
| 测试 | JUnit 6、kotlin.test、kotlinx-coroutines-test、Turbine、MockWebServer、Robolectric、Roborazzi |
| Web 演示 | TypeScript、Vite、Vitest、Canvas 2D、Web NFC、Pretendard 和 Galmuri 字体，不使用 UI 框架 |
| CI | GitHub Actions，负责测试、Android lint、调试版 APK、密钥扫描、Gradle wrapper 校验和，以及将演示部署到 GitHub Pages |

具体版本固定在 [`gradle/libs.versions.toml`](gradle/libs.versions.toml) 和 [`web/package.json`](web/package.json) 中。较新的 AndroidX 版本需要 Android Gradle Plugin 9 和 Gradle 9，因此版本目录停留在仍兼容 Gradle 8.14 的最新一组版本上。

## 项目结构

```text
covid-pass-nfc/
├── .github/workflows/     CI、演示部署和截图工作流
├── app/                   Android 应用（Compose、Room、DataStore、NFC、ML Kit）
│   ├── schemas/           导出的 Room 架构
│   └── src/
│       ├── main/          按角色划分的页面和 ViewModel、适配器、资源
│       └── test/          ViewModel 测试和 Robolectric 页面测试
├── core/                  纯 Kotlin 规则
│   └── src/
│       ├── main/          business, checkin, inspector, pass, privacy, venue, visitor
│       ├── test/          单元测试和 SharedVectorsTest
│       └── testFixtures/  与 :app 测试共享的内存伪对象
├── spec/vectors/          Kotlin 和 TypeScript 共享的测试向量
├── web/                   浏览器演示
│   ├── src/core/          规则的 TypeScript 移植版
│   ├── src/scene/         在 canvas 上绘制的像素咖啡馆场景
│   ├── src/ui/            演示的四个步骤
│   └── test/              Vitest 测试套件，包括共享向量
├── docs/
│   ├── assets/            README 动画
│   ├── screenshots/       由 Roborazzi 在 CI 上渲染的页面
│   └── presentation.pptx  2021 年竞赛幻灯片
├── firebase/              Firestore 规则示例
└── gradle/                版本目录和 wrapper
```

## 快速开始

### Android 应用

需要 JDK 17 或更高版本，以及包含平台 36 的 Android SDK（较新版本的 Android Studio 会同时安装这两者）。签到和写入标签需要一台支持 NFC、运行 Android 8.0 或更高版本的手机。在没有 NFC 的手机上，应用仍可安装，并会说明这一限制。

```bash
./gradlew :app:assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
./gradlew :app:installDebug    # 需连接设备
```

无需任何配置，单台设备即可走通全部流程。用任意一个校验位有效的号码（例如 `123-45-67891`）登记场所，写入标签，设置访客信息，验证接种证明截图，触碰标签，然后在检查员模式下查询这次到访。

### Web 演示

需要 Node.js 22 或更高版本。

```bash
cd web
npm ci
npm run dev     # http://localhost:5173
npm test        # Vitest，包括共享向量
npm run build   # 生成到 web/dist 的静态站点
```

### 可选配置

可在项目根目录的 `local.properties` 中添加以下任意键，该文件已被 git 忽略。同名的环境变量同样有效，在 CI 上使用很方便。

| 键 | 启用的功能 | 未设置时 |
| --- | --- | --- |
| `BUSINESS_API_KEY` | 通过国税厅核验营业登记信息。请使用 data.go.kr 上“국세청_사업자등록정보 진위확인 및 상태조회 서비스”的服务密钥。编码和解码两种形式均可使用。 | 只检查校验位，场所会显示为“未经国税厅核验”。 |
| `INSPECTOR_PIN` | 检查员代码。 | 调试版本使用 `0000`，发布版本会禁用检查员模式。 |
| `FIREBASE_PROJECT_ID`、`FIREBASE_APPLICATION_ID`、`FIREBASE_API_KEY` | 使用 Cloud Firestore 作为共享的访客记录。请从 Firebase 项目的 Android 应用设置中获取这些值。由于应用使用 `FirebaseOptions` 初始化 Firebase，因此不需要 `google-services.json`。 | 签到记录保存在设备上的 Room 数据库中。三个键必须全部设置。 |

使用 Firestore 时，签到记录保存在 `venues/{businessNumber}/checkins/{id}`，字段包括 `visitorName`、`phone`、`venueName`、`checkedInAt`、`date`（`yyyy-MM-dd`，用于按天查询）和 `expireAt`。应用没有实现 Firebase Authentication，因此只能配合允许未经认证访问的规则使用。这对于用完即弃的测试项目尚可接受，但不适用于真实数据。[`firebase/firestore.rules`](firebase/firestore.rules) 展示了生产环境所需的规则：已登录的访客只能追加格式正确的记录，检查员由可信服务器设置的自定义声明来识别，客户端不能更新或删除数据，并对 `expireAt` 设置 TTL 策略。

## 测试

```bash
./gradlew :core:test                 # 规则、解析器、编解码器、NTS 客户端、共享向量
./gradlew :app:testDebugUnitTest     # 使用内存伪对象的 ViewModel 测试、Robolectric 页面测试
./gradlew :app:lintDebug             # Android lint，警告视为错误
./gradlew :app:recordRoborazziDebug  # 重新生成 docs/screenshots
cd web && npm test                   # 用同一组向量测试演示的规则
```

- **`:core`** 有 405 个测试，涵盖营业登记号码的校验和、电话号码和姓名校验、脱敏、接种证明解析器（大量带有噪声和混合日期格式的合成 OCR 文本）、通行证规则的边界情况、标签编解码器、重复签到规则和保留期限规则、包括存储失败情况在内的三个用例、使用 MockWebServer 测试的 NTS 客户端，以及 171 个共享向量。
- **`:app`** 为每个 ViewModel 编写了 JVM 测试，另有 Robolectric 测试使用示例数据渲染五个页面。用 `recordRoborazziDebug` 运行时，同样的测试会生成上方的截图。
- **`web/`** 有 189 个 Vitest 测试，其中大部分是共享向量。
- 每次推送和拉取请求时，CI 都会运行 Android 测试、lint 和调试版构建。演示或向量发生变化时，还会运行演示的测试和构建。

Room、DataStore、NFC、ML Kit、语音和 Firestore 的适配器只是对平台 API 的薄封装，本身没有测试。本应用尚未在实体设备上配合 NFC 标签进行过端到端测试。

## 隐私与安全

- **接种证明不离开设备。** OCR 在本地运行，图片及其文字在解析后即被丢弃。只保存接种剂数、基础免疫所需剂数、最后一剂的接种日期和验证时间。
- **记录最小化。** 一条签到记录只包含访客的姓名、电话号码、场所和时间，这正是流行病学调查所需的信息。检查员看到的列表会对姓名和号码脱敏，直到打开某一条目为止。
- **四周后删除。** 2021 年韩国的指引是出入登记记录在四周后销毁。应用每次启动时都会删除超过 28 天的签到和到访记录。使用 Firestore 时，`expireAt` 用于服务器端的 TTL 策略。
- **不备份个人数据。** 应用数据的云备份和设备间传输均已停用。
- **检查员代码只是演示用的关卡，而不是访问控制。** 它被编译进应用，和 APK 中的任何 API 密钥一样可以被提取出来。真正投入使用时，应在服务器上对检查员进行身份验证，将国税厅密钥放在后端，并依靠 Firestore 规则、Authentication 和 App Check。
- **OCR 不等于证明。** 读取截图无法识别经过编辑的图片，COOV 应用自身的二维码验证也没有实现。通行证检查展示的是流程，而不是可信的凭证核验。

## 获奖与团队

CV-PASS 是全北国立大学（JBNU）的团队项目。它于 2021 年 11 月 26 日获得了 **2021 年全北国立大学（JBNU）计算机系学生作品竞赛银奖**。

| 角色 | 姓名 | 分工 |
| --- | --- | --- |
| 队长 | Lee Jeonghwan | 开发和设计 |
| 队员 | Kim Yeonho | 开发和设计 |
| 队员 | Jeong Jaeyoung | 开发和设计 |
| 队员 | Cho Jumin | 演讲和设计 |

- 竞赛演讲：[2021 年全北国立大学（JBNU）计算机系学生作品竞赛（YouTube）](https://www.youtube.com/watch?v=LHE4dr8aTKQ&list=PLFAjt9goCKzyHfSKoV9AnDuxl1U9w1mLL&index=13)
- 幻灯片：[`docs/presentation.pptx`](docs/presentation.pptx)

## 许可证

源代码以 [MIT 许可证](LICENSE)发布。`docs/presentation.pptx` 中的演示幻灯片仍归团队共同所有。演示使用了 Pretendard 和 Galmuri 字体，二者均采用 SIL Open Font License，许可证文件位于 [`web/public/licenses`](web/public/licenses)。

## 致谢

本项目 2026 年 12 月的重制（包括演示页面和这些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
