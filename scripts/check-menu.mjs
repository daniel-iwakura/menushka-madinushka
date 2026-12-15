import dishes from '../src/dishes.json' with { type: 'json' };
import { recipes } from '../src/recipes.js';

const ids = new Set(dishes.map(({ id }) => id));
if (ids.size !== dishes.length || ids.size !== Object.keys(recipes).length) {
  throw new Error('Номера блюд и рецептов должны совпадать и быть уникальными.');
}

for (const { id } of dishes) {
  const recipe = recipes[id];
  if (!recipe?.ingredients.length || !recipe?.steps.length) {
    throw new Error(`Для блюда № ${id} нет ингредиентов или шагов.`);
  }
}
