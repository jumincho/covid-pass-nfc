import type { Lang } from '../i18n';

/** The app's vibration: a short double buzz. */
const VIBRATION_PATTERN = [0, 120, 80, 120];

/** Confirms a check-in the way the app's CheckInAnnouncer does: a vibration and a spoken line. */
export function announceCheckIn(text: string, lang: Lang): void {
  if ('vibrate' in navigator) navigator.vibrate(VIBRATION_PATTERN);
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang === 'ko' ? 'ko-KR' : 'en-US';
  utterance.rate = 1.05;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
