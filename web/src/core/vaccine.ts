/** COVID-19 vaccines used in Korea's 2021 to 2022 campaign, in the order of the Kotlin enum. */
export const VACCINES = [
  { id: 'PFIZER', primarySeriesDoses: 2, keywords: ['화이자', 'pfizer', '코미나티', 'comirnaty'] },
  { id: 'MODERNA', primarySeriesDoses: 2, keywords: ['모더나', 'moderna', '스파이크박스', 'spikevax'] },
  { id: 'ASTRAZENECA', primarySeriesDoses: 2, keywords: ['아스트라제네카', 'astrazeneca', '백스제브리아', 'vaxzevria'] },
  { id: 'JANSSEN', primarySeriesDoses: 1, keywords: ['얀센', 'janssen'] },
  { id: 'NOVAVAX', primarySeriesDoses: 2, keywords: ['노바백스', 'novavax', '뉴백소비드', 'nuvaxovid'] },
] as const;

export type Vaccine = (typeof VACCINES)[number]['id'];

/** Doses that complete the primary series when a certificate mentions [vaccines]. */
export function primarySeriesDoses(vaccines: readonly Vaccine[]): number {
  const all = VACCINES.filter((v) => vaccines.includes(v.id));
  return all.length > 0 && all.every((v) => v.primarySeriesDoses === 1) ? 1 : 2;
}
