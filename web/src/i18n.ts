import type { LocalDate } from './core/date';

export type Lang = 'ko' | 'en';

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const ko = {
  pageTitle: 'CV-PASS 데모: 태그에 대면 입장 끝',
  pageDescription:
    'NFC 태그 한 번으로 출입명부를 대신하고 접종 증명은 휴대폰 안에서 확인하는 Android 앱 CV-PASS를 브라우저에서 직접 해 볼 수 있습니다.',
  skip: '본문으로 건너뛰기',
  langSwitch: 'English',
  langSwitchLabel: 'Read this page in English',
  github: 'GitHub',

  heroTitle: ['태그에 대면,', '입장 끝.'],
  heroLede:
    '2021년, 매장 입구마다 수기 출입명부와 QR 코드가 있었습니다. CV-PASS는 그 줄을 NFC 태그 한 번으로 바꾼 Android 앱입니다. 접종 증명은 휴대폰 안에서 확인하고, 출입 기록은 역학조사에 필요한 만큼만 4주 동안 남깁니다.',
  heroAward: '2021년 전북대학교 컴퓨터공학부 작품경진대회 은상',
  heroTry: '직접 해 보기',
  heroCode: 'GitHub에서 코드 보기',
  sceneCaption: '카페 전주 출입구, 2021년 11월 26일',
  sceneReplay: '다시 보기',
  sceneAlt:
    '픽셀로 그린 전주 한옥 카페 앞. 방문자가 출입문 옆 NFC 태그에 휴대폰을 대자 문이 열리고 “입장 완료”라는 말풍선이 뜹니다.',

  simTitle: '직접 해 보기',
  simLede:
    '앱의 도메인 규칙을 그대로 브라우저로 옮겨 왔습니다. 매장을 등록하고, 접종 증명을 확인하고, 태그에 대 보고, 역학조사관이 되어 기록을 조회해 보세요. 입력한 정보는 이 페이지 밖으로 나가지 않습니다.',
  steps: ['매장 태그 만들기', '내 정보와 접종 증명', '태그에 대기', '출입 기록 조회'],
  stepRoles: ['사업주', '방문자', '방문자', '역학조사관'],
  next: '다음 단계',

  businessNumber: '사업자등록번호',
  businessNumberHint: '숫자 10자리. 앱의 예시 번호가 들어 있습니다.',
  businessFormat: '숫자 10자리를 모두 입력해 주세요.',
  businessChecksum: '올바르지 않은 번호입니다. 오타가 없는지 확인해 주세요.',
  venueName: '방문자에게 보일 매장 이름',
  venueNameError: (max: number) => `매장 이름을 1자 이상 ${max}자 이하로 입력해 주세요.`,
  venueNameNormalized: (name: string) => `태그에는 “${name}”으로 저장됩니다.`,
  checksumTitle: '검증 번호 계산',
  checksumExplain:
    '앞 9자리에 1, 3, 7, 1, 3, 7, 1, 3, 5를 곱해 모두 더하고, 마지막 곱의 십의 자리를 한 번 더 더합니다. 10에서 합의 끝자리를 뺀 값이 마지막 자리와 같아야 합니다.',
  checksumDigit: '자리',
  checksumWeight: '가중치',
  checksumProduct: '곱',
  checksumSum: (sum: number, carry: number, total: number) => `${sum} + ${carry} = ${total}`,
  checksumExpected: (digit: number) => `검증 번호 ${digit}`,
  checksumMatch: '마지막 자리와 일치합니다.',
  checksumMismatch: (actual: string) => `마지막 자리 ${actual}과 다릅니다.`,
  checksumWaiting: (count: number) => `${count}자리 입력됨`,
  ntsNote:
    '앱은 국세청 API로 대표자명과 개업일자까지 확인합니다. 이 데모는 검증 번호만 확인하므로 매장이 “국세청 미확인”으로 표시됩니다.',
  ntsBadge: '국세청 미확인',
  ndefTitle: '태그에 기록되는 바이트',
  ndefExplain:
    '앱은 NDEF 레코드 두 개를 씁니다. 첫 번째는 매장 정보를 담은 MIME 레코드이고, 두 번째는 태그에 대기만 해도 CV-PASS가 열리게 하는 Android Application Record입니다.',
  ndefRecordVenue: '매장 정보',
  ndefRecordApp: '앱 실행 정보',
  ndefHeader: '헤더',
  ndefTypeLength: '타입 길이',
  ndefPayloadLength: '페이로드 길이',
  ndefType: '타입',
  ndefPayload: '페이로드',
  ndefTotal: (bytes: number) => `모두 ${bytes}바이트`,
  ndefFits: (name: string, used: number, capacity: number) => `${name} ${capacity}바이트 중 ${used}바이트`,
  ndefTooLarge: (name: string, capacity: number) => `${name}에는 들어가지 않습니다 (${capacity}바이트)`,
  ndefInvalid: '사업자등록번호와 매장 이름이 올바르면 태그 내용이 나타납니다.',
  nfcWrite: '실제 NFC 태그에 쓰기',
  nfcWriteUnsupported:
    'Web NFC를 지원하는 Android Chrome에서는 이 버튼으로 빈 NTAG 스티커에 같은 내용을 쓸 수 있습니다. 이 브라우저는 Web NFC를 지원하지 않습니다.',
  nfcWriteWaiting: '쓸 태그에 휴대폰 뒷면을 대 주세요.',
  nfcWriteDone: '태그에 기록했습니다. CV-PASS 앱으로 이 태그에 대면 입장할 수 있습니다.',
  nfcWriteFailed: (message: string) => `태그에 쓰지 못했습니다. ${message}`,

  name: '이름',
  nameError: '접종 증명서에 적힌 이름을 입력해 주세요.',
  phone: '휴대폰 번호',
  phoneError: '010-1234-5678처럼 휴대폰 번호를 입력해 주세요.',
  maskedPreview: (name: string, phone: string) => `역학조사관이 보는 목록에는 ${name}, ${phone}로 가려져 보입니다.`,
  certificateTitle: '접종 증명서',
  certificateSamples: '예시 증명서',
  samples: {
    pfizer: '화이자 2차 완료',
    moderna: '모더나 2차, 6일 전',
    firstDose: '1차만 접종',
    janssen: '얀센 1회',
    booster: '추가 접종',
    someoneElse: '다른 사람의 증명서',
  },
  certificateText: '캡처 이미지에서 읽은 글자',
  certificateTextHint:
    '앱에서는 ML Kit가 COOV 캡처 이미지를 기기 안에서 읽습니다. 여기서는 읽힌 글자가 바로 들어 있으니 고쳐 가며 판정이 어떻게 바뀌는지 볼 수 있습니다.',
  evidenceTitle: '파서가 찾은 근거',
  evidence: {
    name: '이름',
    dose: '접종 차수',
    booster: '추가 접종',
    complete: '접종 완료',
    doseDate: '접종일',
    vaccine: '백신',
    otherDate: '접종일이 아닌 날짜',
    planned: '예정일',
  },
  today: '오늘 날짜',
  todayHint: '판정은 이 날짜를 기준으로 합니다. 경진대회 날인 2021년 11월 26일에서 시작합니다.',
  passLabel: '코로나19 접종 증명',
  passValid: '유효',
  passPending: (date: string) => `${date}부터 유효`,
  passInvalid: '유효하지 않음',
  passNone: '확인 전',
  passDaysRemaining: (days: number) => `${days}일 남음`,
  passDoses: (doses: number) => `${doses}회 접종`,
  passBooster: '추가 접종 포함',
  passLastDose: (date: string) => `마지막 접종일 ${date}`,
  passRule:
    '기본접종(2회, 얀센은 1회)을 마치고 14일이 지나면 유효하며, 추가 접종은 접종 당일부터 유효합니다.',
  passNeedsProfile: '이름과 휴대폰 번호를 먼저 올바르게 입력해 주세요.',
  reasonNameNotFound: (name: string) => `증명서에서 이름(${name})을 찾을 수 없습니다.`,
  reasonNameMismatch: (onCertificate: string, profile: string) =>
    `${profile} 님이 아닌 ${onCertificate} 님의 증명서입니다.`,
  reasonNoDose: '“2차 접종”과 같은 접종 차수를 읽을 수 없습니다.',
  reasonNoDate: '접종일을 읽을 수 없습니다.',
  reasonIncomplete: (doses: number, required: number) => `기본접종 ${required}회 중 ${doses}회만 확인됩니다.`,

  venueMissing: '1단계에서 사업자등록번호와 매장 이름을 올바르게 입력하면 매장 태그가 생깁니다.',
  venueReady: (name: string, number: string) => `${name} (${number})`,
  clock: '현재 시각',
  plusFive: '5분 지나기',
  nextDay: '다음 날로',
  tap: '태그에 휴대폰 대기',
  tapAgain: '한 번 더 대기',
  sound: '음성 안내와 진동',
  nfcRead: '실제 태그로 입장하기',
  nfcReadUnsupported: '이 브라우저는 Web NFC를 지원하지 않아 실제 태그는 읽을 수 없습니다.',
  nfcReadWaiting: '매장 태그에 휴대폰 뒷면을 대 주세요.',
  nfcReadFailed: '태그를 읽지 못했습니다. 휴대폰을 움직이지 말고 다시 시도해 주세요.',
  tagNotCvPass: 'CV-PASS 매장 태그가 아닙니다.',
  tagUnsupported: '더 최신 버전의 CV-PASS로 만든 태그입니다. 앱을 업데이트한 뒤 다시 시도해 주세요.',
  tagProblemTitle: '태그를 인식할 수 없습니다',
  waitingTitle: '매장의 태그에 휴대폰을 대 주세요',
  waitingBody: '출입구에 있는 CV-PASS 태그에 휴대폰 뒷면을 가까이 대 주세요.',
  checkedInTitle: '입장이 완료되었습니다',
  checkedInBody: (venue: string, time: string) => `${venue}, ${time}`,
  alreadyTitle: '이미 입장했습니다',
  alreadyBody: (time: string, venue: string) =>
    `${time}에 ${venue}에 입장했습니다. 10분 안에 다시 태그하면 같은 방문으로 처리됩니다.`,
  passRequiredTitle: '유효한 접종 증명이 필요합니다',
  passRequiredNone: '입장하기 전에 예방접종 증명서를 확인해 주세요.',
  passRequiredPending: (date: string) => `접종 증명은 ${date}부터 유효합니다.`,
  passRequiredInvalid: '확인된 접종 증명이 입장 기준을 충족하지 않습니다.',
  profileMissingTitle: '먼저 내 정보를 등록해 주세요',
  profileMissingBody: '역학조사를 위해 매장에 이름과 휴대폰 번호가 필요합니다.',
  recentVisits: '최근 입장 기록',
  noVisits: '아직 입장 기록이 없습니다.',
  speech: '입장이 완료되었습니다',
  bubble: {
    checkedIn: '입장 완료',
    already: '이미 입장함',
    passRequired: '접종 증명 필요',
    profileMissing: '내 정보 필요',
  },

  gateIntro: '출입 기록을 보려면 조사관 코드를 입력해 주세요.',
  gateCode: '조사관 코드',
  gateHint: '데모 코드는 0000입니다.',
  gateNote: '데모용 확인 절차입니다. 코드가 앱에 포함되어 있어 실제 접근 통제 수단이 아닙니다.',
  gateUnlock: '확인',
  gateError: '코드가 올바르지 않습니다.',
  logDate: '날짜',
  logTitle: (venue: string) => `${venue} 출입명부`,
  logCount: (count: number) => `${count}명`,
  logTime: '시간',
  logName: '이름',
  logPhone: '휴대폰 번호',
  logRevealHint: '줄을 누르면 가려진 정보를 볼 수 있습니다.',
  logEmpty: '이 날짜에 이 매장의 출입 기록이 없습니다.',
  logNoVenue: '1단계에서 매장을 등록하면 그 매장의 출입명부를 조회할 수 있습니다.',
  retentionTitle: '4주 보관',
  retentionBody: (oldest: string, cutoff: string) =>
    `출입 기록은 28일이 지나면 삭제됩니다. 지금 남아 있는 가장 오래된 기록은 ${oldest}이고, ${cutoff} 이전 기록은 이미 지워졌습니다.`,
  retentionEmpty: (cutoff: string) => `출입 기록은 28일이 지나면 삭제됩니다. ${cutoff} 이전 기록은 남아 있지 않습니다.`,
  retentionPurged: (count: number) => `보관 기간이 지난 기록 ${count}건을 삭제했습니다.`,
  advanceWeek: '7일 뒤로',

  rulesTitle: '앱과 같은 규칙으로 동작합니다',
  rulesLede:
    '이 페이지의 판정은 흉내가 아닙니다. Kotlin으로 작성한 앱의 :core 모듈을 TypeScript로 옮겼고, 두 구현은 같은 테스트 벡터 파일을 읽어 같은 답을 내는지 푸시할 때마다 검사합니다.',
  rulesFiles: {
    'business-number': '사업자등록번호 검증과 입력 중 서식',
    'phone-number': '휴대폰 번호 해석과 서식',
    'person-name': '이름 정규화와 비교',
    masking: '이름과 번호 가리기',
    'venue-tag': '태그 페이로드 인코딩과 손상된 태그 거부',
    certificate: 'OCR 글자에서 접종 정보 읽기',
    'pass-policy': '접종 증명 유효 판정',
    'check-in': '10분 중복 입장과 28일 보관',
  } as Record<string, string>,
  rulesCount: (count: number) => `${count}개`,
  rulesTotal: (count: number) => `벡터 ${count}개를 Kotlin과 TypeScript가 함께 통과합니다.`,

  screensTitle: '실제 앱 화면',
  screensLede: 'Jetpack Compose로 만든 앱 화면입니다. CI에서 샘플 데이터로 렌더링해 저장소에 기록합니다.',
  screens: {
    home: '역할 선택',
    pass: '접종 증명',
    'check-in': '입장 완료',
    'owner-dashboard': '매장 현황',
    inspector: '역학조사관 출입 기록',
    'pass-dark': '어두운 테마',
  } as Record<string, string>,

  footerTeam: '전북대학교 팀 프로젝트. 이정환, 김연호, 정재영, 조주민.',
  footerLicense: '소스 코드는 MIT 라이선스입니다.',
  footerFonts: (galmuri: Node, pretendard: Node): Array<Node | string> => [
    '픽셀 글꼴은 ',
    galmuri,
    ', 본문 글꼴은 ',
    pretendard,
    '이며 둘 다 SIL Open Font License를 따릅니다.',
  ],
  footerPrivacy: '이 데모는 서버로 아무것도 보내지 않습니다. 모든 계산은 브라우저 안에서 일어납니다.',

  formatDate: (date: LocalDate) => `${date.year}년 ${date.month}월 ${date.day}일`,
  formatDateWithDay: (date: LocalDate) =>
    `${date.year}년 ${date.month}월 ${date.day}일 (${WEEKDAYS_KO[date.dayOfWeek]})`,
  formatShortDate: (date: LocalDate) => `${date.month}월 ${date.day}일`,
};

export type Strings = typeof ko;

const en: Strings = {
  pageTitle: 'CV-PASS demo: tap the tag and you are in',
  pageDescription:
    'Try CV-PASS in your browser: an Android app that replaces the paper visitor log with one tap on an NFC tag and checks the vaccine pass on the phone.',
  skip: 'Skip to content',
  langSwitch: '한국어',
  langSwitchLabel: '이 페이지를 한국어로 보기',
  github: 'GitHub',

  heroTitle: ['Tap the tag.', 'You’re in.'],
  heroLede:
    'In 2021 every Korean café door had a paper visitor log or a QR code. CV-PASS is an Android app that replaces that queue with one tap on an NFC tag. The vaccine pass is checked on the phone, and the visitor log keeps only what contact tracing needs, for four weeks.',
  heroAward: 'Silver award at the 2021 JBNU CS Student Project Competition',
  heroTry: 'Try it',
  heroCode: 'Read the code on GitHub',
  sceneCaption: 'The door of Café Jeonju, 26 November 2021',
  sceneReplay: 'Replay',
  sceneAlt:
    'A pixel-art hanok café in Jeonju. A visitor holds a phone to the NFC tag beside the door, the door slides open and a speech bubble says checked in.',

  simTitle: 'Try it',
  simLede:
    'The app’s domain rules, running in your browser. Register a venue, verify a vaccine pass, tap the tag, then look up the visitor log as an inspector. Nothing you type leaves this page.',
  steps: ['Make a venue tag', 'Profile and pass', 'Tap the tag', 'Read the log'],
  stepRoles: ['Venue owner', 'Visitor', 'Visitor', 'Inspector'],
  next: 'Next step',

  businessNumber: 'Business registration number',
  businessNumberHint: '10 digits. The app’s example number is filled in.',
  businessFormat: 'Enter all 10 digits.',
  businessChecksum: 'This number is not valid. Check for typos.',
  venueName: 'Venue name shown to visitors',
  venueNameError: (max: number) => `Enter a venue name of 1 to ${max} characters.`,
  venueNameNormalized: (name: string) => `The tag stores it as “${name}”.`,
  checksumTitle: 'Check digit',
  checksumExplain:
    'Multiply the first nine digits by 1, 3, 7, 1, 3, 7, 1, 3, 5 and add them up, then add the tens digit of the last product once more. Ten minus the last digit of that sum must equal the final digit.',
  checksumDigit: 'Digit',
  checksumWeight: 'Weight',
  checksumProduct: 'Product',
  checksumSum: (sum: number, carry: number, total: number) => `${sum} + ${carry} = ${total}`,
  checksumExpected: (digit: number) => `Check digit ${digit}`,
  checksumMatch: 'It matches the final digit.',
  checksumMismatch: (actual: string) => `The final digit is ${actual}.`,
  checksumWaiting: (count: number) => `${count} digits entered`,
  ntsNote:
    'The app also confirms the representative’s name and opening date with the National Tax Service. This demo checks only the check digit, so the venue is marked as not confirmed.',
  ntsBadge: 'Not confirmed by NTS',
  ndefTitle: 'Bytes written to the tag',
  ndefExplain:
    'The app writes two NDEF records. The first is a MIME record with the venue. The second is an Android Application Record, so a tap opens CV-PASS even when it is closed.',
  ndefRecordVenue: 'Venue',
  ndefRecordApp: 'App launch',
  ndefHeader: 'Header',
  ndefTypeLength: 'Type length',
  ndefPayloadLength: 'Payload length',
  ndefType: 'Type',
  ndefPayload: 'Payload',
  ndefTotal: (bytes: number) => `${bytes} bytes in total`,
  ndefFits: (name: string, used: number, capacity: number) => `${used} of ${capacity} bytes on ${name}`,
  ndefTooLarge: (name: string, capacity: number) => `Too large for ${name} (${capacity} bytes)`,
  ndefInvalid: 'The tag contents appear once the number and the venue name are valid.',
  nfcWrite: 'Write to a real NFC tag',
  nfcWriteUnsupported:
    'In Android Chrome with Web NFC, this button writes the same message to a blank NTAG sticker. This browser does not support Web NFC.',
  nfcWriteWaiting: 'Hold the back of your phone to the tag.',
  nfcWriteDone: 'Written. Tap the tag with the CV-PASS app to check in.',
  nfcWriteFailed: (message: string) => `The tag could not be written. ${message}`,

  name: 'Name',
  nameError: 'Enter your name as it appears on your vaccination certificate.',
  phone: 'Mobile number',
  phoneError: 'Enter a Korean mobile number, for example 010-1234-5678.',
  maskedPreview: (name: string, phone: string) => `In the inspector’s list you appear as ${name}, ${phone}.`,
  certificateTitle: 'Vaccination certificate',
  certificateSamples: 'Sample certificates',
  samples: {
    pfizer: 'Pfizer, two doses',
    moderna: 'Moderna, dose 2 six days ago',
    firstDose: 'First dose only',
    janssen: 'Janssen, one dose',
    booster: 'Booster',
    someoneElse: 'Someone else’s',
  },
  certificateText: 'Text read from the screenshot',
  certificateTextHint:
    'In the app, ML Kit reads a COOV screenshot on the device. Here the recognised text is already filled in, so you can edit it and watch the verdict change.',
  evidenceTitle: 'What the parser found',
  evidence: {
    name: 'Name',
    dose: 'Dose',
    booster: 'Booster',
    complete: 'Series complete',
    doseDate: 'Dose date',
    vaccine: 'Vaccine',
    otherDate: 'Other date',
    planned: 'Planned',
  },
  today: 'Today',
  todayHint: 'The verdict is for this date. It starts on 26 November 2021, the day of the competition.',
  passLabel: 'COVID-19 vaccine pass',
  passValid: 'Valid',
  passPending: (date: string) => `Valid from ${date}`,
  passInvalid: 'Not valid',
  passNone: 'Not verified',
  passDaysRemaining: (days: number) => (days === 1 ? '1 day to go' : `${days} days to go`),
  passDoses: (doses: number) => (doses === 1 ? '1 dose' : `${doses} doses`),
  passBooster: 'including a booster',
  passLastDose: (date: string) => `Last dose ${date}`,
  passRule:
    'The primary series (two doses, or one of Janssen) counts from 14 days after its last dose. A booster counts from the day it is given.',
  passNeedsProfile: 'Enter a valid name and mobile number first.',
  reasonNameNotFound: (name: string) => `Your name (${name}) is not on the certificate.`,
  reasonNameMismatch: (onCertificate: string, profile: string) =>
    `This certificate belongs to ${onCertificate}, not ${profile}.`,
  reasonNoDose: 'No dose number such as “2차 접종” could be read.',
  reasonNoDate: 'No vaccination date could be read.',
  reasonIncomplete: (doses: number, required: number) => `Only ${doses} of ${required} primary doses are shown.`,

  venueMissing: 'Enter a valid business number and venue name in step 1 to make the venue tag.',
  venueReady: (name: string, number: string) => `${name} (${number})`,
  clock: 'Time',
  plusFive: 'Wait 5 minutes',
  nextDay: 'Next day',
  tap: 'Tap the tag',
  tapAgain: 'Tap again',
  sound: 'Voice and vibration',
  nfcRead: 'Check in with a real tag',
  nfcReadUnsupported: 'This browser does not support Web NFC, so it cannot read a real tag.',
  nfcReadWaiting: 'Hold the back of your phone to the venue tag.',
  nfcReadFailed: 'The tag could not be read. Hold the phone still and try again.',
  tagNotCvPass: 'This is not a CV-PASS venue tag.',
  tagUnsupported: 'This tag was written by a newer version of CV-PASS. Update the app and try again.',
  tagProblemTitle: 'The tag could not be used',
  waitingTitle: 'Hold your phone to the venue’s tag',
  waitingBody: 'Bring the back of your phone close to the CV-PASS tag at the entrance.',
  checkedInTitle: 'Check-in complete',
  checkedInBody: (venue: string, time: string) => `${venue}, ${time}`,
  alreadyTitle: 'Already checked in',
  alreadyBody: (time: string, venue: string) =>
    `You checked in at ${venue} at ${time}. Tapping again within 10 minutes counts as the same visit.`,
  passRequiredTitle: 'A valid vaccine pass is required',
  passRequiredNone: 'Verify your vaccination certificate before checking in.',
  passRequiredPending: (date: string) => `Your vaccine pass is valid from ${date}.`,
  passRequiredInvalid: 'Your verified vaccine pass does not meet the entry rule.',
  profileMissingTitle: 'Set up your profile first',
  profileMissingBody: 'Venues need your name and mobile number for contact tracing.',
  recentVisits: 'Recent check-ins',
  noVisits: 'No check-ins yet.',
  speech: 'Check-in complete',
  bubble: {
    checkedIn: 'Checked in',
    already: 'Already in',
    passRequired: 'Pass needed',
    profileMissing: 'Profile needed',
  },

  gateIntro: 'Enter the inspector code to view visitor logs.',
  gateCode: 'Inspector code',
  gateHint: 'The demo code is 0000.',
  gateNote: 'Demo gate: the code is built into the app, so it is not real access control.',
  gateUnlock: 'Unlock',
  gateError: 'Incorrect code.',
  logDate: 'Date',
  logTitle: (venue: string) => `${venue} visitor log`,
  logCount: (count: number) => (count === 1 ? '1 visitor' : `${count} visitors`),
  logTime: 'Time',
  logName: 'Name',
  logPhone: 'Mobile number',
  logRevealHint: 'Select a row to reveal the full details.',
  logEmpty: 'No check-ins at this venue on this date.',
  logNoVenue: 'Register a venue in step 1 to look up its visitor log.',
  retentionTitle: 'Kept for four weeks',
  retentionBody: (oldest: string, cutoff: string) =>
    `Check-ins are deleted after 28 days. The oldest one left is from ${oldest}, and everything before ${cutoff} is already gone.`,
  retentionEmpty: (cutoff: string) => `Check-ins are deleted after 28 days. Nothing before ${cutoff} is left.`,
  retentionPurged: (count: number) =>
    count === 1 ? 'Deleted 1 check-in past its retention period.' : `Deleted ${count} check-ins past their retention period.`,
  advanceWeek: 'Skip 7 days',

  rulesTitle: 'The same rules as the app',
  rulesLede:
    'The verdicts on this page are not a mock-up. The app’s :core module, written in Kotlin, is ported to TypeScript, and on every push both implementations read the same test vector files and must give the same answers.',
  rulesFiles: {
    'business-number': 'Business number check digit and formatting while typing',
    'phone-number': 'Mobile number parsing and formatting',
    'person-name': 'Name normalisation and matching',
    masking: 'Masking names and numbers',
    'venue-tag': 'Tag payload encoding and rejecting broken tags',
    certificate: 'Reading vaccination facts from OCR text',
    'pass-policy': 'Vaccine pass validity',
    'check-in': '10-minute duplicate rule and 28-day retention',
  } as Record<string, string>,
  rulesCount: (count: number) => `${count}`,
  rulesTotal: (count: number) => `Kotlin and TypeScript both pass all ${count} vectors.`,

  screensTitle: 'The real app',
  screensLede: 'Screens from the Jetpack Compose app, rendered with sample data in CI and kept in the repository.',
  screens: {
    home: 'Choose a role',
    pass: 'Vaccine pass',
    'check-in': 'Checked in',
    'owner-dashboard': 'Venue dashboard',
    inspector: 'Inspector’s visitor log',
    'pass-dark': 'Dark theme',
  } as Record<string, string>,

  footerTeam: 'A team project at Jeonbuk National University by Lee Jeonghwan, Kim Yeonho, Jeong Jaeyoung and Cho Jumin.',
  footerLicense: 'Source code under the MIT License.',
  footerFonts: (galmuri: Node, pretendard: Node): Array<Node | string> => [
    'Pixel type is ',
    galmuri,
    ' and body type is ',
    pretendard,
    ', both under the SIL Open Font License.',
  ],
  footerPrivacy: 'This demo sends nothing to a server. Everything runs in your browser.',

  formatDate: (date: LocalDate) => `${date.day} ${MONTHS_EN[date.month - 1]} ${date.year}`,
  formatDateWithDay: (date: LocalDate) =>
    `${WEEKDAYS_EN[date.dayOfWeek]} ${date.day} ${MONTHS_EN[date.month - 1]} ${date.year}`,
  formatShortDate: (date: LocalDate) => `${date.day} ${MONTHS_EN[date.month - 1]}`,
};

export const STRINGS: Record<Lang, Strings> = { ko, en };

/**
 * Where the language picked with the toggle is kept. Earlier versions used another key, which is
 * no longer read, so every visitor starts in English once.
 */
const LANG_KEY = 'covid-pass-nfc.language';

/** The page language: a choice saved from the toggle, otherwise English. */
export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'ko' || saved === 'en') return saved;
  } catch {
    // Storage can be unavailable in private windows.
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignored: the choice simply is not remembered.
  }
}
