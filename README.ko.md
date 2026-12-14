<div align="center">

🇺🇸 [English](README.md) | 🇰🇷 **한국어** | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 [日本語](README.ja.md)

<img src="app/src/main/ic_main-playstore.png" alt="CV-PASS 로고" width="96" />

# CV-PASS

**매장 NFC 태그에 휴대폰을 대면, 내 휴대폰 안에서 확인한 접종 증명으로 바로 입장합니다.**

[![라이브 데모](https://img.shields.io/badge/demo-%EB%B8%8C%EB%9D%BC%EC%9A%B0%EC%A0%80%EC%97%90%EC%84%9C%20%ED%95%B4%20%EB%B3%B4%EA%B8%B0-2B57D6)](https://jumincho.github.io/covid-pass-nfc/)
[![CI](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Award](https://img.shields.io/badge/2021%20JBNU%20CS%20Project%20Competition-Silver-silver)

<a href="https://jumincho.github.io/covid-pass-nfc/">
  <img src="docs/assets/demo-ko.gif" width="640" alt="전주 한옥 카페를 그린 픽셀 아트. 방문자가 걸어와 출입문 옆 NFC 태그에 휴대폰을 대자 '입장 완료' 말풍선이 뜹니다." />
</a>

**[브라우저에서 데모 해 보기](https://jumincho.github.io/covid-pass-nfc/)**

</div>

## 만든 이유

2021년 한국의 모든 다중이용시설은 역학조사를 위해 출입명부를 관리해야 했고, 11월부터는 방문자가 접종 증명도 보여 줘야 했습니다. 입구에는 수기 출입명부와 QR 코드 확인이 있었고, 줄은 길어졌으며 이름과 전화번호는 누구나 볼 수 있는 종이에 그대로 남았습니다.

CV-PASS는 이 줄을 태그 한 번으로 바꿉니다. 매장은 출입구에 NFC 태그를 붙입니다. 방문자가 휴대폰을 대면 앱이 휴대폰 안에서 접종 증명을 확인하고, 역학조사에 필요한 정보만 4주 동안 기록합니다.

이 프로젝트는 2021년 전북대학교 컴퓨터공학부 작품경진대회에서 은상을 받았습니다. 이 저장소는 그 앱을 지금의 Android 기술로 처음부터 다시 만든 것이며, 같은 규칙으로 동작하는 브라우저 데모를 함께 담고 있습니다.

## 핵심 특징

- **태그 한 번으로 입장.** 앱이 꺼져 있어도 태그가 앱을 열고, 음성 안내와 진동으로 입장을 알려 줍니다. 10분 안에 다시 대면 같은 방문으로 처리합니다.
- **접종 증명은 기기 안에서 확인.** ML Kit 한국어 모델이 COOV 증명서 캡처를 휴대폰 안에서 읽습니다. 접종 횟수와 마지막 접종일만 남기고 이미지는 저장하지 않습니다.
- **믿을 수 있는 규칙.** 모든 규칙은 단위 테스트 405개를 갖춘 순수 Kotlin 모듈에 있고, 공용 테스트 벡터 171개가 Kotlin 앱과 TypeScript 데모의 결과를 똑같이 맞춥니다.
- **기본값은 개인정보 보호.** 목록에서는 마스킹하고, 28일이 지나면 지우며, 백업에서도 뺍니다.
- **키 없이 바로 실행.** 기기 한 대에서 설정 없이 전부 동작합니다. 국세청 확인과 Cloud Firestore는 설정으로 켭니다.

## 브라우저 데모

[데모](https://jumincho.github.io/covid-pass-nfc/)는 `:core` 규칙을 TypeScript로 옮겨서 앱의 네 단계를 한국어나 영어로 직접 해 보게 합니다.

| 단계 | 역할 | 해 볼 수 있는 것 |
| --- | --- | --- |
| 1. 매장 태그 만들기 | 사업주 | 사업자등록번호를 입력하면서 검증 번호가 계산되는 과정을 봅니다. 앱이 태그에 쓰는 NDEF 바이트와 NTAG213, 215, 216 스티커에 들어가는지도 확인합니다. |
| 2. 내 정보와 접종 증명 | 방문자 | 예시 증명서(2차 접종, 얀센, 추가 접종, 1차 접종만, 다른 사람의 증명서)를 골라 파서가 읽은 내용과 판정 결과를 봅니다. |
| 3. 태그에 대기 | 방문자 | 태그에 대면 카페 장면이 반응합니다. 10분 안에 다시 대 보거나 시계를 하루 뒤로 옮겨 봅니다. |
| 4. 출입 기록 조회 | 역학조사관 | 데모 코드 `0000`으로 열고 날짜별로 마스킹된 기록을 봅니다. |

입력한 정보는 페이지 밖으로 나가지 않습니다. Android의 Chrome에서는 Web NFC로 실제 태그에 쓰고 다시 읽을 수도 있습니다. 픽셀 아트는 태그에 대는 순간을 보여 주는 카페 장면에만 쓰고, 읽고 누르는 부분은 모두 앱과 같은 Material 스타일을 따릅니다. 시스템에서 움직임 줄이기를 켜 두면 장면도 멈춘 상태로 보여 줍니다.

## 스크린샷

| 역할 선택 | 접종 증명 | 입장 완료 | NFC 꺼짐 |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180" alt="방문자의 유효한 접종 증명과 등록된 매장이 표시된 역할 선택 화면" /> | <img src="docs/screenshots/pass.png" width="180" alt="최근 입장 기록이 있는 확인된 접종 증명" /> | <img src="docs/screenshots/check-in.png" width="180" alt="매장 입장 완료" /> | <img src="docs/screenshots/check-in-no-nfc.png" width="180" alt="NFC를 켜 달라고 안내하는 입장하기 화면" /> |
| **매장 현황** | **역학조사관 출입 기록** | **어두운 테마** | |
| <img src="docs/screenshots/owner-dashboard.png" width="180" alt="오늘 방문자 수가 표시된 매장 현황" /> | <img src="docs/screenshots/inspector.png" width="180" alt="이름과 전화번호가 마스킹된 역학조사관 출입 기록" /> | <img src="docs/screenshots/pass-dark.png" width="180" alt="어두운 테마의 접종 증명" /> | |

이 화면들은 GitHub Actions에서 Robolectric과 [Roborazzi](https://github.com/takahirom/roborazzi)가 샘플 데이터로 Compose 화면을 그린 것입니다. Screenshots 워크플로를 직접 실행하면 다시 생성합니다.

## 기능

### 방문자

- **내 정보는 한 번만.** 이름과 휴대폰 번호를 입력하는 즉시 검증하고 형식을 맞춥니다(`010-1234-5678`).
- **접종 증명.** 저장소 권한이 필요 없는 Android 사진 선택 도구로 COOV 접종증명서 캡처를 고릅니다. 파서가 접종자 이름, 접종 차수(`1차/2차/3차 접종`, `추가 접종`), 마지막 접종일을 찾고, 판정 규칙이 *유효*, *아직 유효하지 않음(n일 남음)*, *유효하지 않음* 중 하나를 사유와 함께 정합니다.
- **입장.** 입장 화면을 열어 둔 상태에서, 또는 앱을 닫은 상태에서 매장 태그에 휴대폰을 댑니다. "입장이 완료되었습니다"라는 음성(한국어가 아닌 기기에서는 "Check-in complete")과 진동으로 알려 줍니다. 최근 입장 기록은 접종 증명 화면에 나옵니다.

### 사업주

- **사업자등록.** 사업자등록번호를 입력하는 동안 검증 번호로 확인합니다. API 키가 있으면 번호, 대표자명, 개업일자를 국세청에 확인하고, 키가 없으면 매장에 *국세청 미확인* 표시를 붙입니다.
- **태그 만들기.** 빈 태그를 포맷하고, 쓰기가 가능한지와 용량이 충분한지 확인하며, 실패하면 원인을 알려 줍니다.
- **매장 현황.** 오늘 방문자 수를 실시간으로 보여 줍니다.

### 역학조사관

- **출입 기록.** 조사관 코드를 입력하면 원하는 날짜의 매장 출입 기록을 조회합니다. 목록에서는 이름과 번호를 마스킹하고(`홍*동`, `010-****-5678`), 항목을 하나씩 열 때만 보여 줍니다.

앱은 시스템의 밝은 테마와 어두운 테마를 따르고, 한국어와 영어를 지원합니다. 제목, 결과를 알리는 라이브 리전, 레이블이 붙은 컨트롤로 스크린 리더를 지원하며, Android 13 테마 아이콘용 단색 아이콘도 갖추고 있습니다.

## 동작 방식

매장 태그에는 레코드 두 개로 이루어진 NDEF 메시지가 들어 있습니다.

| 레코드 | 내용 |
| --- | --- |
| MIME `application/vnd.jumincho.cvpass.venue` | UTF-8 JSON: `{"v":1,"id":"1248100998","name":"카페 전주"}` |
| Android Application Record | `com.jumincho.cvpass`. 앱이 실행 중이 아니어도 태그에 대면 CV-PASS가 열립니다. |

`v`는 데이터 형식의 버전입니다. 더 새로운 버전을 만나면 잘못 읽는 대신 "앱을 업데이트해 주세요"라고 분명히 안내합니다. 보통 메시지는 125바이트 정도라서 짧은 매장 이름은 NTAG213 스티커에 들어가고, 앱은 쓰기 전에 태그 용량을 항상 확인합니다.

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

판정 규칙은 [`PassPolicy`](core/src/main/kotlin/com/jumincho/cvpass/core/pass/PassPolicy.kt) 한 곳에 있습니다. 2021년과 2022년에 적용된 한국의 방역패스 기준을 따릅니다. 기본 접종(2회, 얀센은 1회)은 마지막 접종 후 14일이 지나면 인정되고, 추가 접종은 접종한 날부터 인정됩니다. 2022년 1월에 도입된 유효기간 180일은 반영하지 않았습니다.

## 아키텍처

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

- **`:core`** 에는 중요한 규칙이 모두 있고 Android에 의존하지 않습니다. 만들어질 때부터 올바른 값 클래스, 예외 대신 sealed 결과, 흐름마다 하나인 유스케이스(`CheckInService`, `PassVerifier`, `VenueRegistrar`), 저장소와 텍스트 인식과 국세청 조회를 위한 인터페이스로 이루어집니다.
- **`:app`** 은 타입 안전한 Navigation을 쓰는 단일 액티비티 Compose 앱입니다. 화면과 ViewModel은 역할별로 `ui/` 아래에 모여 있습니다. 각 화면은 불변 UI 상태 하나를 그리고, ViewModel은 `:core` 타입과 작은 인터페이스에만 의존해서 가짜 구현으로 테스트합니다. NFC, ML Kit, 음성, Room, DataStore, Firestore는 얇은 어댑터 뒤에 있습니다.
- **의존성 주입**은 직접 구성합니다. `Application`이 가진 `AppContainer`가 모든 객체를 한 번만 만듭니다.
- **`spec/vectors`** 에는 규칙이 어떻게 동작해야 하는지가 JSON으로 들어 있습니다. 사업자등록번호, 휴대폰 번호, 이름, 마스킹, 접종증명서, 판정 규칙, 매장 태그, 중복 입장 기준이 대상입니다. `SharedVectorsTest`는 이를 Kotlin에서, Vitest는 같은 파일을 데모의 TypeScript 코드에서 실행합니다. 한쪽에서만 규칙을 바꾸면 테스트가 실패합니다.

## 기술 스택

| 분야 | 선택 |
| --- | --- |
| 언어와 빌드 | Kotlin 2.2.21, Kotlin DSL과 버전 카탈로그를 쓰는 Gradle 8.14.5, Android Gradle Plugin 8.13.2, KSP |
| Android | compileSdk와 targetSdk 36, minSdk 26, Java 17 바이트코드 |
| UI | Jetpack Compose (BOM 2026.06.01), Material 3, 타입 안전한 경로를 쓰는 Navigation Compose |
| 저장 | Room(출입 기록과 방문 기록), DataStore(프로필, 접종 정보, 매장), 선택적 Cloud Firestore |
| OCR | 한국어 모델을 내장한 ML Kit Text Recognition v2 |
| 네트워크 | OkHttp 5, kotlinx.serialization, kotlinx.coroutines |
| 테스트 | JUnit 6, kotlin.test, kotlinx-coroutines-test, Turbine, MockWebServer, Robolectric, Roborazzi |
| 웹 데모 | TypeScript, Vite, Vitest, Canvas 2D, Web NFC, Pretendard와 Galmuri 글꼴, UI 프레임워크 없음 |
| CI | GitHub Actions로 테스트, Android lint, 디버그 APK, 비밀 키 검사, Gradle wrapper 체크섬, GitHub Pages 데모 배포 |

정확한 버전은 [`gradle/libs.versions.toml`](gradle/libs.versions.toml)과 [`web/package.json`](web/package.json)에 고정되어 있습니다. 더 새로운 AndroidX는 Android Gradle Plugin 9와 Gradle 9가 필요해서, Gradle 8.14에서 동작하는 가장 최신 조합을 유지합니다.

## 프로젝트 구조

```text
covid-pass-nfc/
├── .github/workflows/     CI, 데모 배포, 스크린샷 워크플로
├── app/                   Android 앱 (Compose, Room, DataStore, NFC, ML Kit)
│   ├── schemas/           내보낸 Room 스키마
│   └── src/
│       ├── main/          역할별 화면과 ViewModel, 어댑터, 리소스
│       └── test/          ViewModel 테스트와 Robolectric 화면 테스트
├── core/                  순수 Kotlin 규칙
│   └── src/
│       ├── main/          business, checkin, inspector, pass, privacy, venue, visitor
│       ├── test/          단위 테스트와 SharedVectorsTest
│       └── testFixtures/  :app 테스트와 함께 쓰는 메모리 기반 가짜 구현
├── spec/vectors/          Kotlin과 TypeScript가 함께 쓰는 테스트 벡터
├── web/                   브라우저 데모
│   ├── src/core/          규칙의 TypeScript 버전
│   ├── src/scene/         캔버스에 그리는 픽셀 카페 장면
│   ├── src/ui/            데모의 네 단계
│   └── test/              공용 벡터를 포함한 Vitest 테스트
├── docs/
│   ├── assets/            README 애니메이션
│   ├── screenshots/       CI에서 Roborazzi로 그린 화면
│   └── presentation.pptx  2021년 경진대회 발표 자료
├── firebase/              Firestore 규칙 예시
└── gradle/                버전 카탈로그와 wrapper
```

## 시작하기

### Android 앱

JDK 17 이상과 플랫폼 36이 설치된 Android SDK가 필요합니다(최신 Android Studio를 설치하면 둘 다 들어 있습니다). 입장과 태그 쓰기에는 Android 8.0 이상의 NFC 지원 휴대폰이 필요합니다. NFC가 없는 휴대폰에도 설치는 되고, 앱이 그 제한을 안내합니다.

```bash
./gradlew :app:assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
./gradlew :app:installDebug    # 기기를 연결한 상태에서
```

기기 한 대에서 설정 없이 전부 해 볼 수 있습니다. 검증 번호가 맞는 번호(예: `123-45-67891`)로 매장을 등록하고, 태그를 만들고, 방문자 정보를 입력하고, 증명서 캡처를 확인하고, 태그에 댄 뒤 역학조사관 모드에서 방문 기록을 조회해 보세요.

### 웹 데모

Node.js 22 이상이 필요합니다.

```bash
cd web
npm ci
npm run dev     # http://localhost:5173
npm test        # 공용 벡터를 포함한 Vitest
npm run build   # web/dist에 정적 사이트 생성
```

### 선택 설정

프로젝트 루트의 `local.properties`(git에서 제외됨)에 아래 키를 추가합니다. 같은 이름의 환경 변수도 쓸 수 있어서 CI에서 편리합니다.

| 키 | 켜지는 기능 | 키가 없을 때 |
| --- | --- | --- |
| `BUSINESS_API_KEY` | 국세청 사업자등록 진위 확인. data.go.kr의 "국세청_사업자등록정보 진위확인 및 상태조회 서비스" 인증키를 쓰며, 인코딩 키와 디코딩 키 모두 됩니다. | 검증 번호만 확인하고, 매장은 *국세청 미확인*으로 표시됩니다. |
| `INSPECTOR_PIN` | 역학조사관 코드 | 디버그 빌드는 `0000`을 쓰고, 릴리스 빌드는 역학조사관 모드를 끕니다. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_APPLICATION_ID`, `FIREBASE_API_KEY` | 공용 출입 기록으로 Cloud Firestore 사용. 값은 Firebase 프로젝트의 Android 앱 설정에서 가져옵니다. 앱이 `FirebaseOptions`로 Firebase를 시작하므로 `google-services.json`은 필요 없습니다. | 출입 기록은 기기의 Room 데이터베이스에 남습니다. 세 키를 모두 설정해야 합니다. |

Firestore를 쓰면 출입 기록은 `venues/{businessNumber}/checkins/{id}`에 `visitorName`, `phone`, `venueName`, `checkedInAt`, `date`(`yyyy-MM-dd`, 날짜별 조회용), `expireAt` 필드로 저장됩니다. 앱은 Firebase Authentication을 구현하지 않아서 인증 없는 접근을 허용하는 규칙에서만 동작합니다. 잠깐 쓰는 테스트 프로젝트라면 괜찮지만 실제 데이터에는 맞지 않습니다. [`firebase/firestore.rules`](firebase/firestore.rules)는 실제 운영에 필요한 규칙을 보여 줍니다. 로그인한 방문자는 올바른 형식의 기록만 추가할 수 있고, 역학조사관은 신뢰할 수 있는 서버가 설정한 커스텀 클레임으로 구분하며, 클라이언트는 수정이나 삭제를 할 수 없고, `expireAt`에는 TTL 정책을 둡니다.

## 테스트

```bash
./gradlew :core:test                 # 규칙, 파서, 코덱, 국세청 클라이언트, 공용 벡터
./gradlew :app:testDebugUnitTest     # 가짜 구현을 쓰는 ViewModel 테스트, Robolectric 화면 테스트
./gradlew :app:lintDebug             # 경고도 오류로 처리하는 Android lint
./gradlew :app:recordRoborazziDebug  # docs/screenshots 다시 생성
cd web && npm test                   # 같은 벡터로 데모의 규칙 확인
```

- **`:core`** 테스트는 405개입니다. 사업자등록번호 검증 번호, 휴대폰 번호와 이름 검증, 마스킹, 잡음과 여러 날짜 형식이 섞인 가상의 OCR 텍스트로 확인하는 증명서 파서, 판정 규칙의 경계값, 태그 코덱, 중복 입장과 보관 기간 규칙, 저장 실패까지 포함한 세 유스케이스, MockWebServer로 확인하는 국세청 클라이언트, 공용 벡터 171개를 다룹니다.
- **`:app`** 에는 모든 ViewModel의 JVM 테스트와, 샘플 데이터로 다섯 화면을 그리는 Robolectric 테스트가 있습니다. `recordRoborazziDebug`로 실행하면 같은 테스트가 위의 스크린샷을 만듭니다.
- **`web/`** 에는 Vitest 테스트 189개가 있고, 대부분 공용 벡터입니다.
- CI는 모든 push와 pull request에서 Android 테스트, lint, 디버그 빌드를 실행하고, 데모나 벡터가 바뀌면 데모 테스트와 빌드도 실행합니다.

Room, DataStore, NFC, ML Kit, 음성, Firestore 어댑터는 플랫폼 API를 감싼 얇은 코드라서 별도 테스트가 없습니다. 실제 NFC 태그와 휴대폰으로 처음부터 끝까지 확인하는 테스트는 아직 하지 않았습니다.

## 개인정보 보호와 보안

- **증명서는 기기 밖으로 나가지 않습니다.** OCR은 기기 안에서 실행되고, 이미지와 읽은 글자는 분석 후 버립니다. 접종 횟수, 기본 접종에 필요한 횟수, 마지막 접종일, 확인한 시각만 저장합니다.
- **최소한의 기록.** 출입 기록에는 역학조사에 필요한 이름, 전화번호, 매장, 시각만 담습니다. 역학조사관 목록에서는 항목을 열기 전까지 이름과 번호를 마스킹합니다.
- **4주 뒤 삭제.** 2021년 정부 지침은 출입명부를 4주 뒤 파기하는 것이었습니다. 앱은 실행할 때마다 28일이 지난 기록을 지웁니다. Firestore에서는 `expireAt`을 서버 쪽 TTL 정책에 씁니다.
- **개인정보는 백업하지 않습니다.** 앱 데이터의 클라우드 백업과 기기 간 이전을 꺼 두었습니다.
- **역학조사관 코드는 데모용 잠금이지 접근 제어가 아닙니다.** 코드는 앱 안에 들어 있어서 APK 속 API 키처럼 꺼낼 수 있습니다. 실제 서비스라면 서버에서 역학조사관을 인증하고, 국세청 키는 백엔드 뒤에 두며, Firestore 규칙과 Authentication, App Check를 써야 합니다.
- **OCR은 증명이 아닙니다.** 캡처를 읽는 것만으로는 편집된 이미지를 알아낼 수 없고, COOV 앱 자체의 QR 검증은 구현하지 않았습니다. 접종 확인은 흐름을 보여 주는 것이지 믿을 수 있는 자격 확인이 아닙니다.

## 수상과 팀

CV-PASS는 전북대학교(JBNU)의 팀 프로젝트입니다. 2021년 11월 26일 **2021년 전북대학교 컴퓨터공학부 작품경진대회 은상**을 받았습니다.

| 역할 | 이름 | 담당 |
| --- | --- | --- |
| 팀장 | 이정환 | 개발과 디자인 |
| 팀원 | 김연호 | 개발과 디자인 |
| 팀원 | 정재영 | 개발과 디자인 |
| 팀원 | 조주민 | 발표와 디자인 |

- 경진대회 발표: [2021 전북대학교 컴퓨터공학부 작품경진대회 (YouTube)](https://www.youtube.com/watch?v=LHE4dr8aTKQ&list=PLFAjt9goCKzyHfSKoV9AnDuxl1U9w1mLL&index=13)
- 발표 자료: [`docs/presentation.pptx`](docs/presentation.pptx)

## 라이선스

소스 코드는 [MIT 라이선스](LICENSE)로 공개합니다. 발표 자료 `docs/presentation.pptx`는 팀의 공동 소유입니다. 데모는 SIL Open Font License에 따라 Pretendard와 Galmuri 글꼴을 쓰며, 라이선스 전문은 [`web/public/licenses`](web/public/licenses)에 있습니다.

## 크레딧

이 프로젝트의 2026년 12월 리메이크는 데모 페이지와 README까지 포함해 Claude가 Claude Duet에서
작업했으며, [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)를 사용했습니다.
