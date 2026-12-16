/** 룰렛 한 칸의 각도 (도) */
export function segmentAngle(count: number): number {
  return 360 / count;
}

/**
 * 룰렛을 돌려 winnerIndex 칸이 위쪽 포인터에 멈추도록 최종 회전각을 계산한다.
 * 시계 방향 회전, 0도 = 칸 0이 포인터 바로 아래쪽 시작점에 오도록 칸을 배치한다.
 * extraSpins 바퀴를 더 돌려 긴 애니메이션을 만든다.
 */
export function targetRotation(
  winnerIndex: number,
  count: number,
  currentRotation: number,
  extraSpins = 5,
): number {
  const a = segmentAngle(count);
  const winnerCenter = (winnerIndex + 0.5) * a;
  const base = currentRotation - (((currentRotation % 360) + 360) % 360);
  return base + extraSpins * 360 + (360 - winnerCenter);
}

/** 최종 회전각에서 포인터(위쪽)를 가리키는 칸 번호 */
export function segmentAtPointer(rotation: number, count: number): number {
  const a = segmentAngle(count);
  const normalized = (((-rotation) % 360) + 360) % 360;
  return Math.floor(normalized / a) % count;
}

/** Fisher-Yates 셔플 (random 함수를 주입해 테스트 가능하게) */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
