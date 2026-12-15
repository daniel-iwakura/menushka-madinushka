import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDown, ArrowLeft, ArrowRight, ChefHat, ChevronRight, Clock3, Search,
  Send, Shuffle, UsersRound, Utensils, X,
} from 'lucide-react';
import '@fontsource-variable/manrope';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import dishes from './dishes.json';
import { recipes } from './recipes.js';
import creamChicken from './assets/cream-chicken.webp';
import turkeyPatties from './assets/turkey-patties.webp';
import teriyakiChicken from './assets/teriyaki-chicken.webp';
import salmon from './assets/salmon.webp';
import './styles.css';

const appName = 'Менюшка-Мадинушка';
const home = new URL(document.baseURI);
const pictures = { 1: creamChicken, 2: turkeyPatties, 3: teriyakiChicken, 31: salmon };
const categories = [...new Set(dishes.map(({ category }) => category))];
const categoryLabels = {
  'Паста и итальянская кухня': 'Паста',
  'Рис и азиатская кухня': 'Рис и лапша',
  'Домашний фастфуд': 'Фастфуд',
  'Овощные блюда': 'Овощи',
};
const plurals = new Intl.PluralRules('ru');

function dishUrl(id) {
  return new URL(`dishes/${id}/`, home);
}

function telegramApp() {
  const app = window.Telegram?.WebApp;
  return app?.initData || (app?.platform && app.platform !== 'unknown') ? app : null;
}

function shareUrl(dish) {
  const username = import.meta.env.VITE_TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, '');
  const url = dishUrl(dish.id);
  const share = new URL('https://t.me/share/url');

  if (username && /^[a-z\d_]{5,32}$/i.test(username)) {
    const miniApp = new URL(username, 'https://t.me/');
    miniApp.searchParams.set('startapp', `dish-${dish.id}`);
    share.searchParams.set('url', miniApp.href);
  } else {
    share.searchParams.set('url', url.href);
  }

  share.searchParams.set('text', `Выбрала блюдо: «${dish.title}»`);
  return share.href;
}

function getDishId() {
  const path = location.pathname.slice(home.pathname.length);
  const match = /^dishes\/(\d+)(?:\/(?:index\.html)?)?$/.exec(path);
  if (match) return Number(match[1]);
  if (path !== '' && path !== 'index.html') return NaN;

  const start = new URL(location.href).searchParams.get('tgWebAppStartParam')
    || telegramApp()?.initDataUnsafe?.start_param;
  const startMatch = /^dish-(\d+)$/.exec(start || '');
  return startMatch ? Number(startMatch[1]) : null;
}

function goBack() {
  if (history.length > 1 && document.referrer) {
    const previous = new URL(document.referrer);
    if (previous.origin === home.origin && previous.pathname === home.pathname) {
      history.back();
      return;
    }
  }
  location.assign(home.href);
}

function Header({ menu }) {
  function chooseRandom() {
    const dish = dishes[Math.floor(Math.random() * dishes.length)];
    location.assign(dishUrl(dish.id));
  }

  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <a className="brand" href={home.href}>
          <span className="brand-icon"><Utensils size={18} aria-hidden="true" /></span>
          <span>{appName}</span>
        </a>
        {menu && (
          <button className="shuffle-button" type="button" onClick={chooseRandom}>
            <Shuffle size={17} aria-hidden="true" />
            <span>Наугад</span>
          </button>
        )}
      </div>
    </header>
  );
}

function DishCard({ dish, withPhoto = false }) {
  return (
    <a className={withPhoto ? 'dish-card dish-card-photo' : 'dish-card'} href={dishUrl(dish.id).href}>
      {withPhoto && <img className="card-picture" src={pictures[dish.id]} alt="" loading="lazy" />}
      <div className="card-content">
        <div className="card-meta">
          <span>№ {dish.id}</span>
          <span className="time"><Clock3 size={14} aria-hidden="true" /> {dish.minutes} мин</span>
        </div>
        <h3>{dish.title}</h3>
      </div>
      <span className="card-arrow"><ArrowRight size={17} aria-hidden="true" /></span>
    </a>
  );
}

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
}

function Menu() {
  const previous = history.state?.menuFilters;
  const [query, setQuery] = useState(previous?.query ?? '');
  const [category, setCategory] = useState(previous?.category ?? '');
  const [quick, setQuick] = useState(previous?.quick ?? false);

  useEffect(() => {
    history.replaceState({ ...history.state, menuFilters: { query, category, quick } }, '');
  }, [query, category, quick]);

  const search = normalize(query);
  const number = /^(?:№|#)?\s*(\d+)$/.exec(search);
  const words = search.split(/\s+/);
  const results = dishes.filter((dish) => {
    if (category && category !== dish.category) return false;
    if (quick && dish.minutes > 25) return false;
    if (number) return dish.id === Number(number[1]);
    const description = normalize(`${dish.title} ${dish.category}`);
    return words.every((word) => description.includes(word));
  });
  const featured = search || category || quick ? [] : results.slice(0, 3);
  const remaining = results.slice(featured.length);
  const countLabel = { one: 'блюдо', few: 'блюда' }[plurals.select(results.length)] || 'блюд';

  function reset() {
    setQuery('');
    setCategory('');
    setQuick(false);
  }

  return (
    <main className="shell main">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title">Что будем <em>готовить?</em></h1>
          <p>Выбери блюдо, а я приготовлю.</p>
          <button className="primary-button" type="button" onClick={() => document.getElementById('menu').scrollIntoView()}>
            Смотреть меню <ArrowDown size={17} aria-hidden="true" />
          </button>
        </div>
        <img className="hero-picture" src={salmon} alt="Запечённый лосось в медовой глазури с овощами" fetchPriority="high" />
      </section>

      <section className="menu" id="menu" aria-labelledby="menu-title">
        <div className="menu-heading">
          <div className="menu-title">
            <h2 id="menu-title">Меню</h2>
            <span className="result-count" role="status">{results.length} {countLabel}</span>
          </div>
          <div className="menu-tools">
            <div className="search-field">
              <Search size={18} aria-hidden="true" />
              <input aria-label="Найти блюдо" type="search" placeholder="Найти блюдо" value={query} onChange={(event) => setQuery(event.target.value)} />
              {query && <button aria-label="Очистить поиск" type="button" onClick={() => setQuery('')}><X size={17} aria-hidden="true" /></button>}
            </div>
            <button type="button" className="quick-filter" aria-pressed={quick} onClick={() => setQuick(!quick)}>
              <Clock3 size={16} aria-hidden="true" /> До 25 мин
            </button>
          </div>
        </div>
        <div className="categories" role="group" aria-label="Категории блюд">
          {['', ...categories].map((item) => (
            <button key={item} type="button" className="chip" aria-pressed={category === item} onClick={() => setCategory(item)}>
              {categoryLabels[item] || item || 'Все блюда'}
            </button>
          ))}
        </div>

        {featured.length > 0 && (
          <div className="card-grid featured-grid">
            {featured.map((dish) => <DishCard key={dish.id} dish={dish} withPhoto />)}
          </div>
        )}
        {categories.map((name) => {
          const group = remaining.filter((dish) => dish.category === name);
          if (!group.length) return null;
          return (
            <section className="category-group" key={name}>
              <h2>{name}</h2>
              <div className="card-grid">
                {group.map((dish) => <DishCard key={dish.id} dish={dish} />)}
              </div>
            </section>
          );
        })}
        {!results.length && (
          <div className="empty">
            <ChefHat size={28} aria-hidden="true" />
            <h3>Блюда не найдены</h3>
            <button className="secondary-button" type="button" onClick={reset}>Сбросить фильтры</button>
          </div>
        )}
      </section>
    </main>
  );
}

function MenuLink() {
  return (
    <a className="back-link" href={home.href} onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      goBack();
    }}>
      <ArrowLeft size={17} aria-hidden="true" /> Все блюда
    </a>
  );
}

function ShareButton({ dish }) {
  const href = shareUrl(dish);

  function share(event) {
    const app = telegramApp();
    if (!app?.openTelegramLink) return;
    try {
      app.openTelegramLink(href);
      event.preventDefault();
    } catch {
      // The regular link also works in Telegram clients without the bridge.
    }
  }

  return (
    <div className="share-actions">
      <a className="primary-button share-button" href={href} target="_blank" rel="noopener noreferrer" onClick={share}>
        <Send size={18} aria-hidden="true" /> Поделиться в Telegram
      </a>
    </div>
  );
}

function Dish({ dish }) {
  const recipe = recipes[dish.id];

  return (
    <main className="shell detail">
      <MenuLink />
      <article>
        <div className={pictures[dish.id] ? 'dish-hero has-picture' : 'dish-hero'}>
          <div className="dish-intro">
            <p className="dish-category">№ {dish.id} <span aria-hidden="true">·</span> {dish.category}</p>
            <h1>{dish.title}</h1>
            <div className="dish-facts">
              <span><Clock3 size={17} aria-hidden="true" /> {dish.minutes} мин</span>
              <span><UsersRound size={17} aria-hidden="true" /> 2 порции</span>
            </div>
            <ShareButton dish={dish} />
          </div>
          {pictures[dish.id] && <img src={pictures[dish.id]} alt="" fetchPriority="high" />}
        </div>
        <div className="recipe">
          <section className="ingredients" aria-labelledby="ingredients-title">
            <h2 id="ingredients-title">Что понадобится</h2>
            <ul>{recipe.ingredients.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <section className="steps" aria-labelledby="steps-title">
            <h2 id="steps-title">Как приготовить</h2>
            <ol>{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          </section>
        </div>
      </article>
    </main>
  );
}

function App() {
  const dishId = getDishId();
  const isMenu = dishId === null;
  const dish = dishes.find(({ id }) => id === dishId);

  useEffect(() => {
    if (!isMenu) document.title = dish ? `${dish.title} — ${appName}` : `Блюдо не найдено — ${appName}`;

    const app = telegramApp();
    if (!app) return;
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('6.9')) {
      app.setHeaderColor('#faf7f0');
      app.setBackgroundColor('#faf7f0');
    }
    if (!app.isVersionAtLeast('6.1')) return;
    if (isMenu) {
      app.BackButton.hide();
      return;
    }
    app.BackButton.onClick(goBack);
    app.BackButton.show();
    return () => {
      app.BackButton.offClick(goBack);
      app.BackButton.hide();
    };
  }, [isMenu, dish]);

  return (
    <>
      <Header menu={isMenu} />
      {isMenu && <Menu />}
      {dish && <Dish dish={dish} />}
      {!isMenu && !dish && (
        <main className="shell detail not-found">
          <MenuLink />
          <h1>Блюдо не найдено</h1>
          <p>Выбери другое блюдо в меню.</p>
          <a className="primary-button" href={home.href}>Открыть меню <ChevronRight size={17} aria-hidden="true" /></a>
        </main>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
