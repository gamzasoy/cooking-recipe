import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { recipes } from '../data/recipes';
import { usePantry } from '../hooks/usePantry';
import { STORAGE_LOCATIONS, type StorageLocation } from '../types';
import { isBasic, recommendRecipes, type RecipeMatch } from '../utils/pantry';

const normalize = (s: string) => s.replace(/\s+/g, '');

/** 재료 이름 자동완성용: 레시피에 나오는 재료 이름 (기본 양념 제외) */
const INGREDIENT_OPTIONS = Array.from(
  new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.name)).filter((n) => !isBasic(n))),
).sort((a, b) => a.localeCompare(b, 'ko'));

export function PantryPage() {
  const { items, addItem, removeItem } = usePantry();
  const [name, setName] = useState('');
  const [location, setLocation] = useState<StorageLocation>('냉장');

  const duplicate = name.trim() !== '' && items.some((p) => normalize(p.name) === normalize(name));

  const pantryNames = useMemo(() => items.map((p) => p.name), [items]);
  const ready = useMemo(() => recommendRecipes(recipes, items, 0), [items]);
  const almost = useMemo(
    () => recommendRecipes(recipes, items, 2).filter((m) => m.missing.length > 0),
    [items],
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || duplicate) return;
    addItem(name, location);
    setName('');
  }

  return (
    <main className="page">
      <h1 className="page-title">냉장고</h1>

      <section className="panel">
        <h2>재료 추가</h2>
        <form className="pantry-form" onSubmit={handleSubmit}>
          <input
            className="pantry-input"
            list="ingredient-options"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="재료 이름 (예: 두부, 대파)"
            aria-label="재료 이름"
          />
          <datalist id="ingredient-options">
            {INGREDIENT_OPTIONS.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <div className="segmented" role="group" aria-label="보관 장소">
            {STORAGE_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                className={`seg${location === loc ? ' active' : ''}`}
                aria-pressed={location === loc}
                onClick={() => setLocation(loc)}
              >
                {loc}
              </button>
            ))}
          </div>
          <button type="submit" className="add-btn" disabled={!name.trim() || duplicate}>
            추가
          </button>
        </form>
        {duplicate && <p className="hint">이미 등록된 재료예요.</p>}
      </section>

      <section className="panel">
        <h2>보관 중인 재료 <span className="count">{items.length}</span></h2>
        {items.length === 0 ? (
          <p className="hint">아직 등록된 재료가 없어요. 위에서 재료를 추가해 보세요.</p>
        ) : (
          STORAGE_LOCATIONS.map((loc) => {
            const group = items.filter((p) => p.location === loc);
            if (group.length === 0) return null;
            return (
              <div key={loc} className="storage-group">
                <h3 className="storage-title">{loc}</h3>
                <ul className="tag-list">
                  {group.map((p) => (
                    <li key={p.id} className="tag-item">
                      {p.name}
                      <button
                        type="button"
                        className="tag-remove"
                        aria-label={`${p.name} 삭제`}
                        onClick={() => removeItem(p.id)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })
        )}
      </section>

      <section className="panel">
        <h2>지금 만들 수 있는 요리</h2>
        {ready.length > 0 ? (
          <RecipeMatchList matches={ready} />
        ) : (
          <p className="hint">
            {items.length === 0
              ? '재료를 추가하면 만들 수 있는 요리를 찾아드려요.'
              : '아직 모든 재료가 갖춰진 요리가 없어요. 아래 추천을 참고해 보세요.'}
          </p>
        )}
      </section>

      <section className="panel">
        <h2>재료 1~2개만 더 있으면</h2>
        {almost.length > 0 ? (
          <RecipeMatchList matches={almost} showMissing />
        ) : (
          <p className="hint">추천할 요리가 없어요. 재료를 조금 더 추가해 보세요.</p>
        )}
      </section>

      {pantryNames.length > 0 && (
        <p className="hint center">
          추천은 기본 양념(물, 소금, 후추, 설탕, 식용유)을 있다고 보고 계산해요.
        </p>
      )}
    </main>
  );
}

function RecipeMatchList({ matches, showMissing = false }: { matches: RecipeMatch[]; showMissing?: boolean }) {
  return (
    <ul className="suggest-list">
      {matches.map(({ recipe, owned, missing }) => (
        <li key={recipe.id}>
          <Link to={`/recipe/${recipe.id}`} className="suggest">
            <span className={`suggest-thumb cat-${recipe.category}`} aria-hidden="true">{recipe.emoji}</span>
            <span className="suggest-body">
              <span className="suggest-title">{recipe.title}</span>
              <span className="suggest-meta">
                {recipe.category} · 재료 {owned.length}/{owned.length + missing.length}
              </span>
              {showMissing && missing.length > 0 && (
                <span className="suggest-missing">부족: {missing.join(', ')}</span>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
