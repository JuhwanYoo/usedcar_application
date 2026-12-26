/** 숫자·금액 표시 포맷 */

/** 천 단위 쉼표 */
export function formatNumber(value: number): string {
  return Math.round(value).toLocaleString('ko-KR');
}

/**
 * 만원 단위 금액 (예: 1850 → '1,850만원', 12500 → '1억 2,500만원').
 * unit 을 false 로 주면 '원'을 뺀다 ('1,850만').
 */
export function formatManwon(manwon: number, unit = true): string {
  const rounded = Math.round(manwon);
  const suffix = unit ? '만원' : '만';
  if (Math.abs(rounded) < 10_000) return `${formatNumber(rounded)}${suffix}`;
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);
  const eok = Math.floor(abs / 10_000);
  const rest = abs % 10_000;
  if (rest === 0) return `${sign}${eok}억${unit ? '원' : ''}`;
  return `${sign}${eok}억 ${formatNumber(rest)}${suffix}`;
}

/** 원 단위 금액 (예: 290820 → '290,820원') */
export function formatWon(won: number): string {
  return `${formatNumber(won)}원`;
}

/**
 * 원 금액을 만원 단위로 줄여서 표시 (예: 853000 → '85만원', 86000 → '8.6만원').
 * 10만원 미만은 소수 한 자리까지 보여준다.
 */
export function formatWonAsManwon(won: number): string {
  const manwon = won / 10_000;
  if (Math.abs(manwon) < 10) {
    const oneDecimal = Math.round(manwon * 10) / 10;
    return `${Number.isInteger(oneDecimal) ? oneDecimal : oneDecimal.toFixed(1)}만원`;
  }
  return formatManwon(manwon);
}

/** 주행거리 (예: 85000 → '85,000km') */
export function formatKm(km: number): string {
  return `${formatNumber(km)}km`;
}

/** 주행거리를 만km 단위로 (예: 85000 → '8.5만km') */
export function formatKmShort(km: number): string {
  if (km < 10_000) return formatKm(km);
  const man = Math.round(km / 1000) / 10;
  return `${Number.isInteger(man) ? man : man.toFixed(1)}만km`;
}

/** 비율 (예: 0.683 → '68%') */
export function formatPercent(ratio: number, digits = 0): string {
  return `${(ratio * 100).toFixed(digits)}%`;
}

/** 부호가 붙은 비율 (예: 0.03 → '+3.0%', -0.05 → '-5.0%') */
export function formatSignedPercent(ratio: number, digits = 1): string {
  const fixed = (ratio * 100).toFixed(digits);
  // 반올림해서 0 이 되면 부호를 붙이지 않는다('-0.0%' 방지)
  if (Number(fixed) === 0) return `${(0).toFixed(digits)}%`;
  return `${Number(fixed) > 0 ? '+' : ''}${fixed}%`;
}
