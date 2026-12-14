/**
 * Text that ML Kit might read from COOV screenshots. All of it is synthetic, and each sample
 * matches a case in spec/vectors/certificate.json, so the app's parser agrees on every one.
 */
export const SAMPLE_IDS = ['pfizer', 'moderna', 'firstDose', 'janssen', 'booster', 'someoneElse'] as const;

export type SampleId = (typeof SAMPLE_IDS)[number];

const HEADER = '코로나19 예방접종 증명서';

export function certificateSample(id: SampleId, name: string): string {
  switch (id) {
    case 'pfizer':
      return [HEADER, name, '1990.01.01', '접종완료', '화이자', '2차 접종', '접종일 2021.08.01', '발급일시 2021.11.26 09:12:40'].join('\n');
    case 'moderna':
      return [HEADER, name, '접종완료', '모더나', '2차 접종', '접종일 2021.11.20', '발급일시 2021.11.26 09:12:40'].join('\n');
    case 'firstDose':
      return [HEADER, name, '화이자', '1차 접종', '접종일 2021.10.30'].join('\n');
    case 'janssen':
      return [HEADER, name, '접종완료', '얀센', '1차 접종', '접종일 2021.07.10'].join('\n');
    case 'booster':
      return [HEADER, name, '추가 접종 (3차)', '화이자', '접종일 2021.11.25'].join('\n');
    case 'someoneElse': {
      const other = name.replace(/\s/g, '') === '김철수' ? '이영희' : '김철수';
      return ['예방접종증명서', `성명 ${other}`, '2차 접종', '아스트라제네카', '접종일 2021.08.19'].join('\n');
    }
  }
}
