import { useEffect, useRef, useState } from 'react';

import { resolveCar } from '@/data/catalog';
import type { ResolvedCar } from '@/domain/types';

import { useAppStore } from './store';

/**
 * 계산 기준 시각. 화면이 떠 있는 동안에는 바뀌지 않아 드래그 중에 값이 흔들리지 않는다.
 */
export function useNow(): Date {
  const [now] = useState(() => new Date());
  return now;
}

/** 지금 고른 차를 카탈로그 정보와 함께 돌려준다. 고르지 않았으면 null */
export function useSelectedCar(): ResolvedCar | null {
  const selection = useAppStore((state) => state.selection);
  return selection ? resolveCar(selection) : null;
}

/** 드래그가 멈춘 뒤 이만큼 지나면 손을 떼지 않았어도 저장한다(ms) */
const DRAFT_COMMIT_DELAY = 250;

interface DraftNumber {
  /** 화면에 보여줄 값(드래그 중이면 드래그 중인 값) */
  value: number;
  onChange: (value: number) => void;
  onChangeEnd: (value: number) => void;
}

/**
 * 슬라이더용 임시 값.
 * 드래그하는 동안에는 화면만 바로바로 바꾸고, 손을 떼거나 잠깐 멈췄을 때 저장소에 반영한다.
 * (움직일 때마다 저장하면 기기 저장소에 초당 수십 번 쓰게 된다.)
 */
export function useDraftNumber(committed: number, commit: (value: number) => void): DraftNumber {
  const [draft, setDraft] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const finish = (value: number) => {
    clearTimer();
    commit(value);
    setDraft(null);
  };

  return {
    value: draft ?? committed,
    onChange: (value) => {
      setDraft(value);
      clearTimer();
      timer.current = setTimeout(() => finish(value), DRAFT_COMMIT_DELAY);
    },
    onChangeEnd: finish,
  };
}
