import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import ProductCard from '../components/shop/ProductCard';
import Icon, { Paw } from '../components/ui/Icon';
import { products, categories, subcategories, pets, brands, petNames, formatPrice } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';

const PAGE = 8;
const SORTS = [
  ['popular', 'За популярністю'],
  ['rating', 'За рейтингом'],
  ['cheap', 'Спочатку дешевші'],
  ['expensive', 'Спочатку дорожчі'],
  ['new', 'Новинки'],
];
const PRICE_MAX = Math.ceil(Math.max(...products.map((p) => p.price)) / 100) * 100;

export default function Catalog() {
  const [params, setParams] = useSearchParams();
  const pet = params.get('pet') || '';
  const cat = params.get('cat') || '';
  const sub = params.get('sub') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'popular';
  const [brandSel, setBrandSel] = useState([]);
  const [minP, setMinP] = useState(0);
  const [maxP, setMaxP] = useState(PRICE_MAX);
  const [top, setTop] = useState(false);
  const [sale, setSale] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [panel, setPanel] = useState(false);
  const [query, setQuery] = useState(q);

  useEffect(() => { setQuery(q); }, [q]);
  useEffect(() => { setShown(PAGE); }, [pet, cat, sub, q, sort, brandSel, minP, maxP, top, sale]);
  useEffect(() => {
    document.body.style.overflow = panel ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [panel]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key === 'cat') next.delete('sub');
    setParams(next, { replace: true });
  };

  const base = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter((p) =>
      (!pet || p.pet === pet) &&
      (!cat || p.cat === cat) &&
      (!sub || p.sub === sub) &&
      (!s || `${p.name} ${p.brand} ${p.text}`.toLowerCase().includes(s))
    );
  }, [pet, cat, sub, q]);

  const list = useMemo(() => {
    const l = base.filter((p) =>
      (!brandSel.length || brandSel.includes(p.brand)) &&
      p.price >= minP && p.price <= maxP &&
      (!top || p.rating >= 4.8) &&
      (!sale || p.old)
    );
    const by = {
      popular: (a, b) => b.reviews - a.reviews,
      rating: (a, b) => b.rating - a.rating,
      cheap: (a, b) => a.price - b.price,
      expensive: (a, b) => b.price - a.price,
      new: (a, b) => (b.badge === 'Новинка') - (a.badge === 'Новинка'),
    }[sort];
    return [...l].sort(by);
  }, [base, brandSel, minP, maxP, top, sale, sort]);

  useGlobalReveal(`${list.length}-${shown}-${sort}`);

  const count = (fn) => products.filter(fn).length;
  const chips = [
    pet && [`Для: ${petNames[pet]}`, () => set('pet', '')],
    cat && [categories.find((c) => c.id === cat)?.title, () => set('cat', '')],
    sub && [subcategories[sub]?.title, () => set('sub', '')],
    q && [`Пошук: «${q}»`, () => set('q', '')],
    ...brandSel.map((b) => [b, () => setBrandSel((s) => s.filter((x) => x !== b))]),
    (minP > 0 || maxP < PRICE_MAX) && [`${formatPrice(minP)} – ${formatPrice(maxP)}`, () => { setMinP(0); setMaxP(PRICE_MAX); }],
    top && ['Рейтинг 4.8+', () => setTop(false)],
    sale && ['Зі знижкою', () => setSale(false)],
  ].filter(Boolean);
  const resetAll = () => {
    setParams(new URLSearchParams(), { replace: true });
    setBrandSel([]); setMinP(0); setMaxP(PRICE_MAX); setTop(false); setSale(false);
  };

  const title = sub ? subcategories[sub]?.title : cat ? categories.find((c) => c.id === cat)?.title : pet ? `Товари: ${petNames[pet].toLowerCase()}` : 'Каталог';

  return (
    <div className="page catalog">
      <PageHead crumbs={[['Каталог', title !== 'Каталог' ? '/shop' : null], ...(title !== 'Каталог' ? [[title]] : [])]} title={title} lead={`${list.length} товарів для щасливого життя ваших улюбленців`} />

      <div className="container catalog__layout">
        <aside className={`filters ${panel ? 'is-open' : ''}`} aria-label="Фільтри">
          <div className="filters__head">
            <h2>Фільтри</h2>
            <button className="icon-btn" aria-label="Закрити фільтри" onClick={() => setPanel(false)}><Icon name="close" /></button>
          </div>

          <fieldset className="filter">
            <legend>Тварина</legend>
            <div className="chip-row">
              <button className={`chip ${!pet ? 'is-on' : ''}`} onClick={() => set('pet', '')}>Усі</button>
              {pets.map((p) => (
                <button key={p.id} className={`chip ${pet === p.id ? 'is-on' : ''}`} onClick={() => set('pet', p.id)}>
                  {p.title} <small>{count((x) => x.pet === p.id)}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="filter">
            <legend>Категорія</legend>
            <ul className="filter__list">
              <li><button className={!cat && !sub ? 'is-on' : ''} onClick={() => { set('cat', ''); }}>Усі категорії <small>{products.length}</small></button></li>
              {categories.map((c) => (
                <li key={c.id}>
                  <button className={cat === c.id || subcategories[sub]?.cat === c.id ? 'is-on' : ''} onClick={() => set('cat', c.id)}>
                    {c.title} <small>{count((x) => x.cat === c.id)}</small>
                  </button>
                  {(cat === c.id || subcategories[sub]?.cat === c.id) && (
                    <ul className="filter__sub">
                      {Object.entries(subcategories).filter(([, v]) => v.cat === c.id).map(([id, v]) => (
                        <li key={id}>
                          <button className={sub === id ? 'is-on' : ''} onClick={() => { const n = new URLSearchParams(params); n.set('sub', id); n.delete('cat'); setParams(n, { replace: true }); }}>
                            {v.title} <small>{count((x) => x.sub === id)}</small>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </fieldset>

          <fieldset className="filter">
            <legend>Ціна, ₴</legend>
            <div className="price-range">
              <label><span className="sr-only">Від</span><input type="number" min="0" max={maxP} value={minP} onChange={(e) => setMinP(Math.max(0, Math.min(+e.target.value || 0, maxP)))} /></label>
              <span aria-hidden="true">—</span>
              <label><span className="sr-only">До</span><input type="number" min={minP} max={PRICE_MAX} value={maxP} onChange={(e) => setMaxP(Math.max(minP, Math.min(+e.target.value || 0, PRICE_MAX)))} /></label>
            </div>
            <div className="dual-range" style={{ '--a': `${(minP / PRICE_MAX) * 100}%`, '--b': `${(maxP / PRICE_MAX) * 100}%` }}>
              <input type="range" min="0" max={PRICE_MAX} step="10" value={minP} aria-label="Мінімальна ціна" onChange={(e) => setMinP(Math.min(+e.target.value, maxP - 50))} />
              <input type="range" min="0" max={PRICE_MAX} step="10" value={maxP} aria-label="Максимальна ціна" onChange={(e) => setMaxP(Math.max(+e.target.value, minP + 50))} />
            </div>
          </fieldset>

          <fieldset className="filter">
            <legend>Бренд</legend>
            {brands.map((b) => (
              <label key={b} className="check">
                <input type="checkbox" checked={brandSel.includes(b)} onChange={() => setBrandSel((s) => (s.includes(b) ? s.filter((x) => x !== b) : [...s, b]))} />
                <span className="check__box" aria-hidden="true"><Icon name="check" size={14} /></span>
                {b} <small>{count((x) => x.brand === b)}</small>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter">
            <legend>Додатково</legend>
            <label className="switch"><input type="checkbox" checked={top} onChange={(e) => setTop(e.target.checked)} /><span aria-hidden="true" />Рейтинг 4.8 і вище</label>
            <label className="switch"><input type="checkbox" checked={sale} onChange={(e) => setSale(e.target.checked)} /><span aria-hidden="true" />Лише зі знижкою</label>
          </fieldset>

          <div className="filters__foot">
            <button className="btn btn--ghost" onClick={resetAll}>Скинути</button>
            <button className="btn btn--dark" onClick={() => setPanel(false)}>Показати {list.length}</button>
          </div>
        </aside>
        {panel && <div className="filters__backdrop" onClick={() => setPanel(false)} />}

        <section className="catalog__main" aria-label="Товари">
          <div className="toolbar">
            <form className="toolbar__search" role="search" onSubmit={(e) => { e.preventDefault(); set('q', query.trim()); }}>
              <Icon name="search" size={20} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Пошук у каталозі" aria-label="Пошук у каталозі" />
              {query && <button type="button" className="icon-btn icon-btn--sm" aria-label="Очистити" onClick={() => { setQuery(''); set('q', ''); }}><Icon name="close" size={16} /></button>}
            </form>
            <button className="btn btn--ghost toolbar__filters" onClick={() => setPanel(true)}>
              <Icon name="sliders" size={18} /> Фільтри {chips.length > 0 && <span className="count-dot">{chips.length}</span>}
            </button>
            <label className="select">
              <span className="sr-only">Сортування</span>
              <select value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)}>
                {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <Icon name="chevron" size={16} />
            </label>
          </div>

          {chips.length > 0 && (
            <div className="active-chips">
              {chips.map(([label, off]) => (
                <button key={label} className="chip chip--active" onClick={off}>{label} <Icon name="close" size={14} /></button>
              ))}
              <button className="link-under" onClick={resetAll}>Скинути все</button>
            </div>
          )}

          {list.length === 0 ? (
            <div className="empty">
              <Paw size={44} />
              <h2>Нічого не знайшли</h2>
              <p>Спробуйте змінити фільтри або пошуковий запит.</p>
              <button className="btn btn--dark" onClick={resetAll}>Скинути фільтри</button>
            </div>
          ) : (
            <>
              <div className="grid">
                {list.slice(0, shown).map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
              </div>
              <div className="catalog__more">
                <p>Показано {Math.min(shown, list.length)} з {list.length}</p>
                <div className="progress"><span style={{ width: `${(Math.min(shown, list.length) / list.length) * 100}%` }} /></div>
                {shown < list.length && <button className="btn btn--ghost" onClick={() => setShown((n) => n + PAGE)}>Показати ще</button>}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
