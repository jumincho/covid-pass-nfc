<div align="center">

🇺🇸 **English** | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 [日本語](README.ja.md)

<img src="app/src/main/ic_main-playstore.png" alt="CV-PASS logo" width="96" />

# CV-PASS

**Tap a venue's NFC tag, show a vaccination pass checked on your own phone, and you are in.**

[![Live demo](https://img.shields.io/badge/demo-try%20it%20in%20the%20browser-2B57D6)](https://jumincho.github.io/covid-pass-nfc/)
[![CI](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/ci.yml)
[![Demo](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml/badge.svg?branch=main)](https://github.com/jumincho/covid-pass-nfc/actions/workflows/demo.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B-3DDC84?logo=android&logoColor=white)
![Kotlin](https://img.shields.io/badge/Kotlin-2.2-7F52FF?logo=kotlin&logoColor=white)
![Award](https://img.shields.io/badge/2021%20JBNU%20CS%20Project%20Competition-Silver-silver)

<a href="https://jumincho.github.io/covid-pass-nfc/">
  <img src="docs/assets/demo-en.gif" width="640" alt="Pixel art of a hanok café in Jeonju. A visitor walks up, taps the NFC tag by the door and a 'Checked in' bubble appears." />
</a>

**[Try the demo in your browser](https://jumincho.github.io/covid-pass-nfc/)**

</div>

## Why it exists

In 2021 every venue in Korea had to keep an entry log for contact tracing, and from November
visitors also had to prove they were vaccinated. At the door that meant paper sign-in sheets
and QR scans: slow queues, and names and phone numbers left on a clipboard for anyone to read.

CV-PASS replaces the queue with one tap. The venue sticks an NFC tag by its entrance. The
visitor taps it, the app checks their vaccination pass on the phone itself, and the visit is
logged for four weeks with only what contact tracers need.

The project won the silver award at the 2021 JBNU CS Student Project Competition. This
repository is a full rebuild of it in today's Android stack, with a browser demo that runs the
same rules.

## Highlights

- **One tap check-in.** A tag opens the app even when it is closed, and the check-in is
  confirmed with speech and a vibration. A second tap within 10 minutes counts as the same
  visit.
- **The pass is read on the device.** ML Kit's Korean model reads a COOV certificate
  screenshot locally. Only the dose count and the last dose date are kept, never the image.
- **Rules you can trust.** Every rule lives in a pure Kotlin module with 405 unit tests, and
  171 shared test vectors keep the Kotlin app and the TypeScript demo in exact agreement.
- **Private by default.** Logs are masked in lists, deleted after 28 days and excluded from
  backups.
- **Runs without keys.** The app works on one device out of the box. The National Tax Service
  check and Cloud Firestore switch on through configuration.

## The browser demo

The [demo](https://jumincho.github.io/covid-pass-nfc/) walks through the app's four steps in
Korean or English, using a TypeScript port of the `:core` rules.

| Step | Role | What you can try |
| --- | --- | --- |
| 1. Make a venue tag | Owner | Type a business number and watch its check digit being computed. See the exact NDEF bytes the app writes and whether they fit an NTAG213, 215 or 216 sticker. |
| 2. Your details and pass | Visitor | Pick a sample certificate (two doses, Janssen, a booster, a first dose only, someone else's) and see what the parser reads and how the pass policy decides. |
| 3. Tap the tag | Visitor | Tap and watch the café scene react. Try a second tap within 10 minutes, or move the clock forward a day. |
| 4. Look up the log | Inspector | Unlock with the demo code `0000` and browse masked entries by day. |

Nothing you type leaves the page. In Chrome on Android, the demo can also write a real tag and
read one back through Web NFC. The pixel art appears only in the café scene, where it shows the
tap itself. Everything you read and press uses the app's own Material look, and the scene holds
still when your system asks for reduced motion.

## Screenshots

| Role chooser | Vaccination pass | Check-in complete | NFC turned off |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="180" alt="Role chooser showing the visitor's valid pass and the registered venue" /> | <img src="docs/screenshots/pass.png" width="180" alt="Verified vaccination pass with a recent check-in" /> | <img src="docs/screenshots/check-in.png" width="180" alt="Check-in complete at the venue" /> | <img src="docs/screenshots/check-in-no-nfc.png" width="180" alt="Check-in screen asking to turn on NFC" /> |
| **Venue dashboard** | **Inspector log** | **Dark theme** | |
| <img src="docs/screenshots/owner-dashboard.png" width="180" alt="Venue dashboard with today's visitor count" /> | <img src="docs/screenshots/inspector.png" width="180" alt="Inspector log with masked names and phone numbers" /> | <img src="docs/screenshots/pass-dark.png" width="180" alt="Vaccination pass in the dark theme" /> | |

The screens are rendered from Compose with sample data by Robolectric and
[Roborazzi](https://github.com/takahirom/roborazzi) on GitHub Actions. The Screenshots workflow
re-records them when it is started by hand.

## Features

### Visitor

- **Details once.** Name and Korean mobile number, validated and formatted as you type
  (`010-1234-5678`).
- **Vaccination pass.** Pick a screenshot of the COOV certificate with the Android photo
  picker, which needs no storage permission. The parser finds the holder's name, the dose
  (`1차/2차/3차 접종`, `추가 접종`) and the date of the last dose. The pass policy then answers
  *valid*, *not yet valid (n days to go)* or *not valid* with a reason.
- **Check-in.** Tap the venue's tag with the check-in screen open or with the app closed. A
  spoken "입장이 완료되었습니다" ("Check-in complete" on devices not set to Korean) and a
  vibration confirm it. Recent check-ins are listed on the pass screen.

### Venue owner

- **Business registration.** The number (사업자등록번호) is checked against its check digit as
  it is typed. With an API key, the number, the representative's name and the opening date are
  confirmed with the National Tax Service. Without one, the venue is marked *not verified with
  the National Tax Service*.
- **Tag writing.** Formats blank tags, checks that the tag is writable and large enough, and
  explains each failure.
- **Dashboard.** Today's visitor count, updated live.

### Inspector

- **Visitor log.** After the inspector code, look up a venue's check-ins for any day. Names and
  numbers are masked in the list (`홍*동`, `010-****-5678`) and revealed one entry at a time.

The app follows the system's light or dark theme, speaks English and Korean, supports screen
readers with headings, live regions and labelled controls, and has a monochrome icon for
Android 13 themed icons.

## How it works

A venue tag holds an NDEF message with two records.

| Record | Content |
| --- | --- |
| MIME `application/vnd.jumincho.cvpass.venue` | UTF-8 JSON: `{"v":1,"id":"1248100998","name":"카페 전주"}` |
| Android Application Record | `com.jumincho.cvpass`, so a tap opens CV-PASS even when it is not running |

`v` versions the payload. Readers reject a newer version with a clear "update the app" message
instead of misreading it. A typical message is about 125 bytes, so short venue names fit an
NTAG213 sticker, and the app checks every tag's capacity before writing.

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

The pass policy lives in one place,
[`PassPolicy`](core/src/main/kotlin/com/jumincho/cvpass/core/pass/PassPolicy.kt). It models
Korea's vaccine pass as applied in 2021 and 2022. The primary series (two doses, or one of
Janssen) counts from 14 days after its last dose, and a booster counts from the day it is
given. The 180-day expiry added in January 2022 is not modelled.

## Architecture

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

- **`:core`** holds every rule that matters and has no Android dependency. It uses value
  classes that are valid by construction, sealed results instead of exceptions, one use case per
  flow (`CheckInService`, `PassVerifier`, `VenueRegistrar`) and interfaces for storage, text
  recognition and the tax service lookup.
- **`:app`** is a single-activity Compose app with type-safe Navigation. Screens and their
  ViewModels are grouped by role under `ui/`. Each screen renders one immutable UI state, and
  ViewModels depend only on `:core` types and small interfaces, so they are tested with fakes.
  NFC, ML Kit, speech, Room, DataStore and Firestore sit behind thin adapters.
- **Dependency injection** is manual. `AppContainer`, owned by the `Application`, builds
  everything once.
- **`spec/vectors`** holds the expected behaviour of the rules as plain JSON: business numbers,
  phone numbers, names, masking, certificates, the pass policy, venue tags and the check-in
  window. `SharedVectorsTest` runs them against Kotlin, and Vitest runs the same files against
  the demo's TypeScript port. A rule that changes on one side only fails a test.

## Tech stack

| Area | Choice |
| --- | --- |
| Language and build | Kotlin 2.2.21, Gradle 8.14.5 with the Kotlin DSL and a version catalog, Android Gradle Plugin 8.13.2, KSP |
| Android | compileSdk and targetSdk 36, minSdk 26, Java 17 bytecode |
| UI | Jetpack Compose (BOM 2026.06.01), Material 3, Navigation Compose with type-safe routes |
| Storage | Room (visitor log and history), DataStore (profile, pass facts, venue), optional Cloud Firestore |
| OCR | ML Kit Text Recognition v2 with the bundled Korean model |
| Networking | OkHttp 5, kotlinx.serialization, kotlinx.coroutines |
| Testing | JUnit 6, kotlin.test, kotlinx-coroutines-test, Turbine, MockWebServer, Robolectric, Roborazzi |
| Web demo | TypeScript, Vite, Vitest, Canvas 2D, Web NFC, Pretendard and Galmuri fonts, no UI framework |
| CI | GitHub Actions for tests, Android lint, a debug APK, a secret scan, the Gradle wrapper checksum and the demo's deployment to GitHub Pages |

Exact versions are pinned in [`gradle/libs.versions.toml`](gradle/libs.versions.toml) and
[`web/package.json`](web/package.json). Newer AndroidX releases require Android Gradle Plugin 9
and Gradle 9, so the catalog stays on the newest set that works with Gradle 8.14.

## Project structure

```text
covid-pass-nfc/
├── .github/workflows/     CI, demo deployment and screenshot workflows
├── app/                   Android app (Compose, Room, DataStore, NFC, ML Kit)
│   ├── schemas/           Exported Room schema
│   └── src/
│       ├── main/          Screens and ViewModels by role, adapters, resources
│       └── test/          ViewModel and Robolectric screen tests
├── core/                  Pure Kotlin rules
│   └── src/
│       ├── main/          business, checkin, inspector, pass, privacy, venue, visitor
│       ├── test/          Unit tests and SharedVectorsTest
│       └── testFixtures/  In-memory fakes shared with :app tests
├── spec/vectors/          Test vectors shared by Kotlin and TypeScript
├── web/                   Browser demo
│   ├── src/core/          TypeScript port of the rules
│   ├── src/scene/         Pixel café scene drawn on a canvas
│   ├── src/ui/            The four demo steps
│   └── test/              Vitest suites, including the shared vectors
├── docs/
│   ├── assets/            README animation
│   ├── screenshots/       Screens rendered on CI by Roborazzi
│   └── presentation.pptx  2021 competition slides
├── firebase/              Example Firestore rules
└── gradle/                Version catalog and wrapper
```

## Getting started

### Android app

You need JDK 17 or newer and the Android SDK with platform 36 (a recent Android Studio installs
both). Checking in and writing tags needs an NFC phone running Android 8.0 or newer. On a phone
without NFC the app still installs and explains the limitation.

```bash
./gradlew :app:assembleDebug   # app/build/outputs/apk/debug/app-debug.apk
./gradlew :app:installDebug    # with a device connected
```

Everything works on one device without configuration. Register a venue with any number that
has a valid check digit (for example `123-45-67891`), write a tag, set up a visitor, verify a
certificate screenshot, tap the tag and look the visit up in inspector mode.

### Web demo

You need Node.js 22 or newer.

```bash
cd web
npm ci
npm run dev     # http://localhost:5173
npm test        # Vitest, including the shared vectors
npm run build   # static site in web/dist
```

### Optional configuration

Add any of these keys to `local.properties` in the project root, which git ignores. Environment
variables with the same names also work, which helps on CI.

| Key | Enables | Without it |
| --- | --- | --- |
| `BUSINESS_API_KEY` | National Tax Service verification of business registrations, with the service key of "국세청_사업자등록정보 진위확인 및 상태조회 서비스" from data.go.kr. The encoded and decoded keys both work. | Only the check digit is validated, and the venue is shown as *not verified with the National Tax Service*. |
| `INSPECTOR_PIN` | The inspector code. | Debug builds use `0000`, and release builds turn inspector mode off. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_APPLICATION_ID`, `FIREBASE_API_KEY` | Cloud Firestore as the shared visitor log. Take the values from your Firebase project's Android app settings. No `google-services.json` is needed, because the app starts Firebase with `FirebaseOptions`. | Check-ins stay in the Room database on the device. All three keys must be set. |

With Firestore, check-ins are stored at `venues/{businessNumber}/checkins/{id}` with
`visitorName`, `phone`, `venueName`, `checkedInAt`, `date` (`yyyy-MM-dd`, for per-day queries)
and `expireAt`. The app does not implement Firebase Authentication, so it only works against
rules that allow unauthenticated access. That is fine for a throwaway test project and not for
real data. [`firebase/firestore.rules`](firebase/firestore.rules) shows what production needs:
signed-in visitors who can only append well-formed entries, inspectors identified by a custom
claim set on a trusted server, no client updates or deletes, and a TTL policy on `expireAt`.

## Testing

```bash
./gradlew :core:test                 # rules, parser, codec, NTS client, shared vectors
./gradlew :app:testDebugUnitTest     # ViewModels with in-memory fakes, Robolectric screen tests
./gradlew :app:lintDebug             # Android lint, warnings as errors
./gradlew :app:recordRoborazziDebug  # re-record docs/screenshots
cd web && npm test                   # the demo's rules against the same vectors
```

- **`:core`** has 405 tests: the business-number checksum, phone and name validation, masking,
  the certificate parser on many synthetic OCR texts with noise and mixed date formats,
  pass-policy boundaries, the tag codec, the duplicate and retention rules, the three use cases
  including storage failures, the NTS client against MockWebServer, and the 171 shared vectors.
- **`:app`** has JVM tests for every ViewModel and Robolectric tests that render five screens
  with sample data. With `recordRoborazziDebug` the same tests record the screenshots above.
- **`web/`** has 189 Vitest tests, most of them the shared vectors.
- CI runs the Android tests, lint and a debug build on every push and pull request, and the
  demo's tests and build whenever the demo or the vectors change.

The adapters for Room, DataStore, NFC, ML Kit, speech and Firestore are thin wrappers around
platform APIs and have no tests of their own. The app has not yet been run end to end on a
physical device with NFC tags.

## Privacy and security

- **Certificates stay on the device.** OCR runs locally, and the image and its text are
  discarded after parsing. Only the dose count, the doses the series needs, the last dose date
  and the time of the check are stored.
- **Minimal logs.** A check-in holds the visitor's name, phone number, venue and time, which is
  what contact tracing needs. Inspector lists mask names and numbers until an entry is opened.
- **Four weeks, then gone.** Korean guidance in 2021 was to destroy entry logs after four
  weeks. The app deletes check-ins and visits older than 28 days on every start. With
  Firestore, `expireAt` is meant for a server-side TTL policy.
- **No backups of personal data.** Cloud backup and device-to-device transfer are turned off for
  the app's data.
- **The inspector code is a demo gate, not access control.** It is compiled into the app and can
  be extracted, as can any API key in an APK. A real deployment would sign inspectors in on a
  server, keep the tax service key behind a backend and rely on Firestore rules, Authentication
  and App Check.
- **OCR is not proof.** Reading a screenshot cannot detect an edited image, and the COOV app's
  own QR verification is not implemented. The pass check shows the flow, not a trustworthy
  credential check.

## Award and team

CV-PASS is a team project from Jeonbuk National University (JBNU). It received the **silver
award at the 2021 JBNU CS Student Project Competition** on November 26, 2021.

| Role | Name | Responsibility |
| --- | --- | --- |
| Lead | Lee Jeonghwan | Development and design |
| Member | Kim Yeonho | Development and design |
| Member | Jeong Jaeyoung | Development and design |
| Member | Cho Jumin | Presentation and design |

- Competition presentation: [2021 JBNU CS Student Project Competition (YouTube)](https://www.youtube.com/watch?v=LHE4dr8aTKQ&list=PLFAjt9goCKzyHfSKoV9AnDuxl1U9w1mLL&index=13)
- Slides: [`docs/presentation.pptx`](docs/presentation.pptx)

## License

The source code is released under the [MIT License](LICENSE). The presentation slides in
`docs/presentation.pptx` remain jointly owned by the team. The demo uses the Pretendard and
Galmuri fonts under the SIL Open Font License, with their licenses in
[`web/public/licenses`](web/public/licenses).

## Credits

The December 2026 remake of this project, including the demo page and these READMEs, was done
by Claude in Claude Duet, using the [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer).
