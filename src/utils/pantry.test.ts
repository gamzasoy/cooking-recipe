import { describe, expect, it } from 'vitest';
import { matchRecipe, matchesIngredient, recommendRecipes } from './pantry';
import type { PantryItem, Recipe } from '../types';

const recipe = (id: string, names: string[]): Recipe => ({
  id,
  title: id,
  description: '',
  emoji: '',
  category: '한식',
  difficulty: '쉬움',
  cookTimeMinutes: 10,
  baseServings: 2,
  ingredients: names.map((name) => ({ name, amount: 1, unit: '개' })),
  steps: [{ text: '조리' }],
  tags: [],
});

const item = (name: string): PantryItem => ({ id: name, name, location: '냉장' });

describe('matchesIngredient', () => {
  it('포함 관계로 같은 재료를 찾는다', () => {
    expect(matchesIngredient('돼지고기', '돼지고기 앞다리살')).toBe(true);
    expect(matchesIngredient('마늘', '다진 마늘')).toBe(true);
    expect(matchesIngredient('두부', '두부')).toBe(true);
  });
  it('다른 재료는 매칭하지 않는다', () => {
    expect(matchesIngredient('소고기', '돼지고기 앞다리살')).toBe(false);
    expect(matchesIngredient('', '두부')).toBe(false);
  });
});

describe('matchRecipe', () => {
  it('기본 양념은 필요 재료에서 뺀다', () => {
    const m = matchRecipe(recipe('a', ['두부', '소금', '물']), []);
    expect(m.missing).toEqual(['두부']);
  });
  it('있는 재료와 없는 재료를 나눈다', () => {
    const m = matchRecipe(recipe('a', ['두부', '대파', '김치']), ['두부']);
    expect(m.owned).toEqual(['두부']);
    expect(m.missing).toEqual(['대파', '김치']);
  });
});

describe('recommendRecipes', () => {
  const recipes = [
    recipe('all', ['두부', '대파']),
    recipe('one', ['두부', '김치']),
    recipe('none', ['소고기', '버섯']),
  ];
  it('지금 바로 만들 수 있는 요리만 고른다', () => {
    const r = recommendRecipes(recipes, [item('두부'), item('대파')], 0);
    expect(r.map((m) => m.recipe.id)).toEqual(['all']);
  });
  it('부족한 재료가 적은 순서로 정렬한다', () => {
    const r = recommendRecipes(recipes, [item('두부'), item('대파')], 1);
    expect(r.map((m) => m.recipe.id)).toEqual(['all', 'one']);
  });
  it('냉장고가 비어 있으면 추천이 없다', () => {
    expect(recommendRecipes(recipes, [], 0)).toEqual([]);
  });
});
