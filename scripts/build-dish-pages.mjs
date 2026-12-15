import { mkdir, readFile, writeFile } from 'node:fs/promises';
import dishes from '../src/dishes.json' with { type: 'json' };
import { recipes } from '../src/recipes.js';

const dist = new URL('../dist/', import.meta.url);
const template = await readFile(new URL('index.html', dist), 'utf8');
const baseTag = '<base href="./">';

if (!template.includes(baseTag)) {
  throw new Error('В собранном index.html отсутствует относительный тег base.');
}

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const ids = new Set(dishes.map(({ id }) => id));
if (ids.size !== dishes.length || ids.size !== Object.keys(recipes).length) {
  throw new Error('Номера блюд и рецептов должны совпадать и быть уникальными.');
}

for (const { id, title, minutes } of dishes) {
  const recipe = recipes[id];
  if (!recipe?.ingredients.length || !recipe?.steps.length) {
    throw new Error(`Для блюда № ${id} нет ингредиентов или шагов.`);
  }

  const directory = new URL(`dishes/${id}/`, dist);
  const pageTitle = escapeHtml(`${title} — Менюшка-Мадинушка`);
  const description = escapeHtml(`${title}. Рецепт на 2 порции, около ${minutes} мин.`);
  const page = template
    .replace(baseTag, '<base href="../../">')
    .replace(/<title>[^<]*<\/title>/, () => `<title>${pageTitle}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, prefix) => `${prefix}${description}`);

  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), page);
}

console.log(`Подготовлено ${dishes.length} отдельных страниц блюд.`);
