export type Meal = "breakfast" | "lunch" | "dinner" | "snacks";

export const MEALS: Meal[] = ["breakfast", "lunch", "dinner", "snacks"];

export interface Food {
  id: number;
  name: string;
  brand: string | null;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  is_custom: number;
}

export interface DiaryEntry {
  id: number;
  date: string;
  meal: Meal;
  food_id: number;
  servings: number;
  food: Food;
}

export interface Goals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface WeightEntry {
  id: number;
  date: string;
  weight: number;
}

export function entryMacros(e: DiaryEntry) {
  return {
    calories: e.food.calories * e.servings,
    protein: e.food.protein * e.servings,
    carbs: e.food.carbs * e.servings,
    fat: e.food.fat * e.servings,
  };
}
