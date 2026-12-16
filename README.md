# Менюшка Мадинушки

Домашнее меню на двоих. Можно открыть блюдо по ссылке, посмотреть рецепт и поделиться выбором в Telegram. При отправке Telegram предлагает выбрать чат и подставляет название блюда со ссылкой.

[Открыть меню на GitHub Pages](https://daniel-iwakura.github.io/menushka-madinushka/)

## Локальный запуск

Используй Node.js 22.12 или новее.

```sh
npm ci
npm run dev
```

`npm run build` собирает React SPA в `dist/`. Все 74 маршрута используют один `index.html`. React Router хранит номер блюда после `#`, например `/#/dishes/31`, поэтому прямые ссылки работают на GitHub Pages. `npm run preview` показывает готовую сборку. [React Router HashRouter](https://reactrouter.com/api/declarative-routers/HashRouter)

## GitHub Pages

В настройках репозитория в разделе **Settings → Pages → Build and deployment → Source** выбери **GitHub Actions**. [Инструкция GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Workflow [Publish to GitHub Pages](.github/workflows/pages.yml) собирает и публикует меню при пуше в основную ветку. Первый запуск также можно запустить вручную во вкладке **Actions**. Адрес проекта на GitHub Pages имеет вид `https://<владелец>.github.io/menushka-madinushka/`.

## Telegram Mini App

1. Создай бота через [@BotFather](https://t.me/BotFather) командой `/newbot` или выбери бота, которым управляешь.
2. Укажи HTTPS-адрес меню на GitHub Pages для кнопки бота через `/setmenubutton`. Открой приложение из чата бота, выбери блюдо и воспользуйся нижней кнопкой Telegram «Поделиться блюдом». [Инструкция Telegram](https://core.telegram.org/bots/webapps#launching-mini-apps-from-the-menu-button)

В Mini App цвета подстраиваются под тему Telegram. Системные отступы учитывают кнопки Telegram и границы экрана. [Рекомендации Telegram](https://core.telegram.org/bots/webapps#designing-mini-apps)

Чтобы ссылки из чата открывали карточку внутри Mini App, включи **Main Mini App** в @BotFather и укажи тот же адрес Pages. Затем добавь переменную репозитория `TELEGRAM_BOT_USERNAME` в **Settings → Secrets and variables → Actions → Variables** и запусти workflow повторно. Локально ту же переменную можно передать как `VITE_TELEGRAM_BOT_USERNAME`. [Основное приложение Telegram](https://core.telegram.org/bots/webapps#launching-the-main-mini-app)

## Обновление меню

- [`src/dishes.json`](src/dishes.json) хранит названия, исходные номера, категории и ориентировочное время.
- [`src/recipes.js`](src/recipes.js) хранит ингредиенты и шаги для двух порций. При изменении рецептов учитывай продуктовый стоп-лист. Для мяса, рыбы и яиц ориентируйся на указанную готовность, время зависит от размера порций и техники. [Таблица температур FoodSafety.gov](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures)
- Номер блюда входит в его ссылку. Для нового блюда добавь запись с новым номером в оба файла и фотографию `<номер>.webp` в папку блюд.

## Фотографии

У каждого блюда есть фото в каталоге и на странице рецепта. Фотографии сгенерированы встроенным ImageGen и сохранены по номерам блюд в [`src/assets/dishes/`](src/assets/dishes). Значок сайта сделан из обложки с лососем. [Промпты для новых фотографий](branding/dish-photo-prompts.md)

<details>
<summary>Промпты ImageGen</summary>

- [Блюдо № 31](src/assets/dishes/31.webp) — Use case: photorealistic-natural. Generate a single editorial food photograph for the hero of a Russian family recipe menu, wide landscape framing. A generous oval matte ivory ceramic plate with two portions of golden oven-baked salmon in honey glaze, roasted broccoli florets and orange carrots, on a warm oatmeal linen tabletop. Overhead at a slight angle, plate and fish filling the central 70% so the picture survives a square or a wide crop. Luminous morning window light from the upper left, restrained earthy tones, tactile ceramic, quiet modern cookbook art direction, appetizing and recognizably homemade. No raw herb garnish, no dill, no onions, no text, no marks, no collage.
- [Блюдо № 1](src/assets/dishes/1.webp) — Use case: photorealistic-natural. A single landscape 4:3 photograph for a compact Russian recipe card. Juicy oven-tender pieces of chicken breast and abundant sliced button mushrooms in a glossy pale cream sauce in a shallow off-white stoneware bowl. Tight overhead three-quarter shot, centered dish, warm off-white cloth and natural daylight, polished home-cook cookbook styling. Realistic portions and recognizable ingredients. No parsley, no onion, no scattered herb garnish, no text or watermark.
- [Блюдо № 2](src/assets/dishes/2.webp) — Use case: photorealistic-natural. A single landscape 4:3 editorial food photograph. Two juicy round golden oven-baked turkey patties and a generous scoop of smooth mashed potatoes on a speckled light cream ceramic plate. Slight overhead camera looking into the plate, central composition, muted oat-colored linen table, natural daylight, genuine homemade meal with appealing contrasting textures. No herbs, no onion, no decorative garnishes, no text or watermark.
- [Блюдо № 3](src/assets/dishes/3.webp) — Use case: photorealistic-natural. A single landscape 4:3 culinary photograph of glossy cubed chicken in a dark amber teriyaki glaze next to fluffy white rice in a warm ivory ceramic bowl. A small sprinkle of toasted sesame seeds. Centered overhead three-quarter composition, warm linen background, subtle natural window light, appetizing modern cookbook styling for a Russian home menu. No spring onions, no herbs, no chopsticks across the dish, no text or watermark.

</details>
