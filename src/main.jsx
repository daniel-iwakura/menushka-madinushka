import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router';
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
const initialFilters = { query: '', category: '', quick: false };
const categoryLabels = {
  'Паста и итальянская кухня': 'Паста',
  'Рис и азиатская кухня': 'Рис и лапша',
  'Домашний фастфуд': 'Фастфуд',
  'Овощные блюда': 'Овощи',
};
const plurals = new Intl.PluralRules('ru');

function dishPath(id) {
  return `/dishes/${id}`;
}

function telegramApp() {
  const app = window.Telegram?.WebApp;
  return app?.initData || (app?.platform && app.platform !== 'unknown') ? app : null;
}

function shareUrl(dish) {
  const username = import.meta.env.VITE_TELEGRAM_BOT_USERNAME?.trim().replace(/^@/, '');
  const url = new URL(home);
  url.hash = dishPath(dish.id);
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

function applyTelegramLaunchRoute() {
  const url = new URL(window.location.href);
  if (url.hash.startsWith('#/')) return;

  const start = url.searchParams.get('tgWebAppStartParam') ?? telegramApp()?.initDataUnsafe?.start_param;
  const dish = /^dish-(\d+)$/.exec(start || '');
  const launch = new URLSearchParams(url.hash.slice(1));
  const hasLaunchParams = [...launch.keys()].some((key) => key.startsWith('tgWebApp'));
  if (!dish && !hasLaunchParams) return;

  // Telegram's SDK has already read its launch parameters from the fragment.
  url.hash = dish ? dishPath(dish[1]) : '/';
  history.replaceState(history.state, '', url);
}

function Header({ menu }) {
  const navigate = useNavigate();

  function chooseRandom() {
    const dish = dishes[Math.floor(Math.random() * dishes.length)];
    navigate(dishPath(dish.id), { state: { fromMenu: true } });
  }

  return (
    <header className="topbar">
      <div className="shell topbar-inner">
        <Link className="brand" to="/">
          <span className="brand-icon"><Utensils size={18} aria-hidden="true" /></span>
          <span>{appName}</span>
        </Link>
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
    <Link className={withPhoto ? 'dish-card dish-card-photo' : 'dish-card'} to={dishPath(dish.id)} state={{ fromMenu: true }}>
      {withPhoto && <img className="card-picture" src={pictures[dish.id]} alt="" loading="lazy" />}
      <div className="card-content">
        <div className="card-meta">
          <span>№ {dish.id}</span>
          <span className="time"><Clock3 size={14} aria-hidden="true" /> {dish.minutes} мин</span>
        </div>
        <h3>{dish.title}</h3>
      </div>
      <span className="card-arrow"><ArrowRight size={17} aria-hidden="true" /></span>
    </Link>
  );
}

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е').trim();
}

function Menu({ filters, updateFilters }) {
  const { query, category, quick } = filters;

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
              <input aria-label="Найти блюдо" type="search" placeholder="Найти блюдо" value={query} onChange={(event) => updateFilters({ query: event.target.value })} />
              {query && <button aria-label="Очистить поиск" type="button" onClick={() => updateFilters({ query: '' })}><X size={17} aria-hidden="true" /></button>}
            </div>
            <button type="button" className="quick-filter" aria-pressed={quick} onClick={() => updateFilters({ quick: !quick })}>
              <Clock3 size={16} aria-hidden="true" /> До 25 мин
            </button>
          </div>
        </div>
        <div className="categories" role="group" aria-label="Категории блюд">
          {['', ...categories].map((item) => (
            <button key={item} type="button" className="chip" aria-pressed={category === item} onClick={() => updateFilters({ category: item })}>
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
            <button className="secondary-button" type="button" onClick={() => updateFilters(initialFilters)}>Сбросить фильтры</button>
          </div>
        )}
      </section>
    </main>
  );
}

function MenuLink({ onBack }) {
  return (
    <Link className="back-link" to="/" onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onBack();
    }}>
      <ArrowLeft size={17} aria-hidden="true" /> Все блюда
    </Link>
  );
}

function ShareButton({ dish }) {
  const href = shareUrl(dish);
  const app = telegramApp();
  const mainButton = app?.openTelegramLink ? app.MainButton : null;

  const openInTelegram = useCallback(() => {
    if (!app?.openTelegramLink) return false;
    try {
      app.openTelegramLink(href);
      return true;
    } catch {
      return false;
    }
  }, [app, href]);

  useEffect(() => {
    if (!mainButton) return;

    function shareDish() {
      if (!openInTelegram()) window.location.assign(href);
    }

    mainButton.setText('Поделиться блюдом');
    mainButton.onClick(shareDish);
    mainButton.show();
    return () => {
      mainButton.offClick(shareDish);
      mainButton.hide();
    };
  }, [href, mainButton, openInTelegram]);

  if (mainButton) return null;

  return (
    <div className="share-actions">
      <a
        className="primary-button share-button"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => {
          if (openInTelegram()) event.preventDefault();
        }}
      >
        <Send size={18} aria-hidden="true" /> Поделиться в Telegram
      </a>
    </div>
  );
}

function Dish({ dish, onBack }) {
  const recipe = recipes[dish.id];

  useEffect(() => {
    document.title = `${dish.title} — ${appName}`;
  }, [dish.title]);

  return (
    <main className="shell detail">
      <MenuLink onBack={onBack} />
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

function NotFound({ onBack }) {
  useEffect(() => {
    document.title = `Блюдо не найдено — ${appName}`;
  }, []);

  return (
    <main className="shell detail not-found">
      <MenuLink onBack={onBack} />
      <h1>Блюдо не найдено</h1>
      <p>Выбери другое блюдо в меню.</p>
      <Link className="primary-button" to="/">Открыть меню <ChevronRight size={17} aria-hidden="true" /></Link>
    </main>
  );
}

function DishRoute({ onBack }) {
  const { id } = useParams();
  const dish = dishes.find((item) => String(item.id) === id);
  return dish ? <Dish dish={dish} onBack={onBack} /> : <NotFound onBack={onBack} />;
}

function App() {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const isMenu = pathname === '/';
  const fromMenu = state?.fromMenu === true;
  const [filters, setFilters] = useState(initialFilters);
  const menuScroll = useRef(0);

  const backToMenu = useCallback(() => {
    if (fromMenu && history.length > 1) navigate(-1);
    else navigate('/', { replace: true });
  }, [fromMenu, navigate]);

  function updateFilters(changes) {
    setFilters((current) => ({ ...current, ...changes }));
  }

  useLayoutEffect(() => {
    window.scrollTo({ top: isMenu ? menuScroll.current : 0, behavior: 'instant' });
    if (!isMenu) return;

    document.title = appName;
    const rememberScroll = () => { menuScroll.current = window.scrollY; };
    window.addEventListener('scroll', rememberScroll, { passive: true });
    return () => window.removeEventListener('scroll', rememberScroll);
  }, [isMenu, pathname]);

  useEffect(() => {
    const app = telegramApp();
    if (!app) return;
    app.ready();
    app.expand();
    if (app.isVersionAtLeast('6.9')) {
      app.setHeaderColor('#faf7f0');
      app.setBackgroundColor('#faf7f0');
    }
  }, []);

  useEffect(() => {
    const app = telegramApp();
    if (!app?.isVersionAtLeast('6.1')) return;
    if (isMenu) {
      app.BackButton.hide();
      return;
    }
    app.BackButton.onClick(backToMenu);
    app.BackButton.show();
    return () => {
      app.BackButton.offClick(backToMenu);
      app.BackButton.hide();
    };
  }, [isMenu, backToMenu]);

  return (
    <>
      <Header menu={isMenu} />
      <Routes>
        <Route path="/" element={<Menu filters={filters} updateFilters={updateFilters} />} />
        <Route path="/dishes/:id" element={<DishRoute onBack={backToMenu} />} />
        <Route path="*" element={<NotFound onBack={backToMenu} />} />
      </Routes>
    </>
  );
}

applyTelegramLaunchRoute();
history.scrollRestoration = 'manual';
createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
