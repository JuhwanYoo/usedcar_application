import type { OwnershipCost } from '@/domain/tco';
import { chartColors } from '@/theme';

import type { BarSegment } from './SegmentedBar';

/**
 * 연간 유지비를 네 항목으로 나눈 값. 항목마다 색이 고정돼 있어
 * 어느 화면에서든 보험료는 파랑, 자동차세는 주황, 연료비는 청록, 정비비는 노랑이다.
 */
export function getCostSegments(cost: OwnershipCost, fuelLabel = '연료비'): BarSegment[] {
  return [
    { key: 'insurance', label: '보험료', value: cost.insurance.totalWon, color: chartColors.insurance },
    { key: 'carTax', label: '자동차세', value: cost.carTax.totalWon, color: chartColors.carTax },
    { key: 'fuel', label: fuelLabel, value: cost.fuel.annualWon, color: chartColors.fuel },
    { key: 'maintenance', label: '정비·소모품', value: cost.maintenanceWon, color: chartColors.maintenance },
  ];
}
