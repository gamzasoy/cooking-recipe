import { describe, expect, it } from 'vitest';
import { segmentAtPointer, shuffle, targetRotation } from './roulette';

describe('targetRotation', () => {
  it('당첨 칸이 포인터에 멈춘다 (여러 칸, 여러 시작 각도)', () => {
    for (const count of [2, 5, 8]) {
      for (let w = 0; w < count; w++) {
        for (const start of [0, 37, 359, 720 + 123]) {
          const r = targetRotation(w, count, start);
          expect(segmentAtPointer(r, count)).toBe(w);
        }
      }
    }
  });
  it('항상 현재 회전각보다 크게 돈다', () => {
    const start = 1000;
    expect(targetRotation(0, 6, start)).toBeGreaterThan(start);
    expect(targetRotation(5, 6, start)).toBeGreaterThan(start);
  });
});

describe('shuffle', () => {
  it('원소를 보존하고 원본을 바꾸지 않는다', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, () => 0.3);
    expect([...out].sort()).toEqual([1, 2, 3, 4, 5]);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
});
