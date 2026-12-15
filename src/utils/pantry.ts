import type { PantryItem, Recipe } from '../types';

/** 굳이 냉장고에 등록하지 않아도 있다고 가정하는 기본 양념 */
export const BASIC_INGREDIENTS = ['물', '소금', '후추', '설탕', '식용유'];

const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, '');

export function isBasic(name: string): boolean {
  const n = normalize(name);
  return BASIC_INGREDIENTS.some((b) => normalize(b) === n);
}

/**
 * 냉장고 재료명과 레시피 재료명이 같은 재료인지 판단한다.
 * 예) 냉장고 '돼지고기' ↔ 레시피 '돼지고기 앞다리살', '마늘' ↔ '다진 마늘'
 */
export function matchesIngredient(pantryName: string, recipeIngredientName: string): boolean {
  const a = normalize(pantryName);
  const b = normalize(recipeIngredientName);
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

export interface RecipeMatch {
  recipe: Recipe;
  /** 냉장고에 있는 재료 (기본 양념 제외) */
  owned: string[];
  /** 없는 재료 (기본 양념 제외) */
  missing: string[];
}

export function matchRecipe(recipe: Recipe, pantryNames: string[]): RecipeMatch {
  const needed = recipe.ingredients.map((i) => i.name).filter((n) => !isBasic(n));
  const owned: string[] = [];
  const missing: string[] = [];
  for (const name of needed) {
    if (pantryNames.some((p) => matchesIngredient(p, name))) owned.push(name);
    else missing.push(name);
  }
  return { recipe, owned, missing };
}

/**
 * 만들 수 있는 요리를 추천한다. 부족한 재료가 적은 요리부터 보여준다.
 * maxMissing 개 이하로 부족한 요리만 포함 (0 = 지금 바로 만들 수 있는 요리)
 */
export function recommendRecipes(
  recipes: Recipe[],
  pantry: PantryItem[],
  maxMissing: number,
): RecipeMatch[] {
  const names = pantry.map((p) => p.name);
  return recipes
    .map((r) => matchRecipe(r, names))
    .filter((m) => m.missing.length <= maxMissing)
    .sort((a, b) => a.missing.length - b.missing.length || b.owned.length - a.owned.length);
}
