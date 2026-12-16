import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { recipes } from '../data/recipes';
import { usePantry } from '../hooks/usePantry';
import { CATEGORIES, type Category, type Recipe } from '../types';
import { recommendRecipes } from '../utils/pantry';
import { segmentAngle, shuffle, targetRotation } from '../utils/roulette';

/** 룰렛에 한 번에 올리는 최대 칸 수 (너무 많으면 글씨가 작아져요) */
const MAX_SEGMENTS = 8;
const SPIN_MS = 4000;
const COLORS = ['#ff8a3d', '#ffd43b', '#69db7c', '#4dabf7', '#da77f2', '#ff6b6b', '#63e6be', '#ffa94d'];

export function RoulettePage() {
  const { items } = usePantry();
  const [category, setCategory] = useState<Category | null>(null);
  const [pantryOnly, setPantryOnly] = useState(false);
  const [seed, setSeed] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<Recipe | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const candidates = useMemo(() => {
    let list = recipes.filter((r) => !category || r.category === category);
    if (pantryOnly) {
      const ok = new Set(recommendRecipes(list, items, 0).map((m) => m.recipe.id));
      list = list.filter((r) => ok.has(r.id));
    }
    return list;
    // seed는 "다른 메뉴로 다시 뽑기"를 위해 목록을 새로 섞을 때 바뀐다
  }, [category, pantryOnly, items, seed]);

  const slices = useMemo(() => shuffle(candidates).slice(0, MAX_SEGMENTS), [candidates]);
  const count = slices.length;
  const canSpin = count >= 2 && !spinning;

  function spin() {
    if (!canSpin) return;
    const w = Math.floor(Math.random() * count);
    setWinner(null);
    setSpinning(true);
    setRotation((prev) => targetRotation(w, count, prev));
    timer.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(slices[w]);
    }, SPIN_MS);
  }

  function reshuffle() {
    if (spinning) return;
    setWinner(null);
    setSeed((s) => s + 1);
  }

  const a = count > 0 ? segmentAngle(count) : 360;

  return (
    <main className="page">
      <h1 className="page-title">오늘의 메뉴 룰렛</h1>

      <section className="panel roulette-filters">
        <div className="chips" role="group" aria-label="카테고리">
          {[null, ...CATEGORIES].map((c) => (
            <button
              key={c ?? 'all'}
              type="button"
              className={`chip${category === c ? ' active' : ''}`}
              aria-pressed={category === c}
              disabled={spinning}
              onClick={() => { setCategory(c); setWinner(null); }}
            >
              {c ?? '전체'}
            </button>
          ))}
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={pantryOnly}
            disabled={spinning}
            onChange={(e) => { setPantryOnly(e.target.checked); setWinner(null); }}
          />
          냉장고 재료로 만들 수 있는 요리만
        </label>
        {pantryOnly && items.length === 0 && (
          <p className="hint">냉장고에 재료가 없어요. <Link to="/pantry">냉장고</Link>에서 재료를 먼저 추가해 주세요.</p>
        )}
      </section>

      <section className="roulette-stage">
        <div className="wheel-wrap">
          <div className="pointer" aria-hidden="true" />
          <svg
            viewBox="-100 -100 200 200"
            className="wheel"
            style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.17, 0.67, 0.12, 1)` : 'none' }}
            role="img"
            aria-label={count > 0 ? `룰렛: ${slices.map((r) => r.title).join(', ')}` : '룰렛 목록이 비어 있어요'}
          >
            {count === 0 && <circle r="98" fill="var(--border)" />}
            {slices.map((r, i) => {
              const start = (i * a - 90) * (Math.PI / 180);
              const end = ((i + 1) * a - 90) * (Math.PI / 180);
              const R = 98;
              const large = a > 180 ? 1 : 0;
              const d = count === 1
                ? `M0 0 L${R} 0 A${R} ${R} 0 1 1 ${-R} 0 A${R} ${R} 0 1 1 ${R} 0 Z`
                : `M0 0 L${R * Math.cos(start)} ${R * Math.sin(start)} A${R} ${R} 0 ${large} 1 ${R * Math.cos(end)} ${R * Math.sin(end)} Z`;
              const short = r.title.length > 7 ? `${r.title.slice(0, 7)}…` : r.title;
              return (
                <g key={r.id}>
                  <path d={d} fill={COLORS[i % COLORS.length]} stroke="var(--surface)" strokeWidth="1" />
                  <text
                    x={90}
                    y={0}
                    transform={`rotate(${(i + 0.5) * a - 90})`}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fontSize={count > 6 ? 7.5 : 9}
                    fontWeight="700"
                    fill="#2a2420"
                  >
                    {r.emoji} {short}
                  </text>
                </g>
              );
            })}
            <circle r="10" fill="var(--surface)" stroke="var(--border)" strokeWidth="2" />
          </svg>
        </div>

        <button type="button" className="spin-btn" onClick={spin} disabled={!canSpin}>
          {spinning ? '돌아가는 중…' : '돌려!'}
        </button>
        {count < 2 && !spinning && (
          <p className="hint">룰렛을 돌리려면 요리가 2개 이상 필요해요. 조건을 조금 넓혀 보세요.</p>
        )}
        {count >= 2 && !spinning && (
          <button type="button" className="link-btn" onClick={reshuffle}>
            다른 요리 후보로 바꾸기 ({candidates.length}개 중 {count}개)
          </button>
        )}
      </section>

      {winner && (
        <section className="panel roulette-result" aria-live="polite">
          <p className="result-label">오늘의 메뉴는</p>
          <div className={`suggest-thumb big cat-${winner.category}`} aria-hidden="true">{winner.emoji}</div>
          <h2 className="result-title">{winner.title}</h2>
          <p className="card-meta">{winner.category} · ⏱ {winner.cookTimeMinutes}분 · {winner.difficulty}</p>
          <div className="result-actions">
            <Link to={`/recipe/${winner.id}`} className="add-btn link">레시피 보기</Link>
            <button type="button" className="chip" onClick={spin}>다시 돌리기</button>
          </div>
        </section>
      )}
    </main>
  );
}
