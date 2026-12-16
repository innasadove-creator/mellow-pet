import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import Photo from '../components/ui/Photo';
import ProductArt from '../components/art/ProductArt';
import ProductCard from '../components/shop/ProductCard';
import Icon, { Paw, Stars } from '../components/ui/Icon';
import { getProduct, products, categories, subcategories, petNames, reviews as baseReviews, pexels, formatPrice, FREE_SHIPPING } from '../data/catalog';
import { useShop } from '../context/ShopContext';
import { useGlobalReveal } from '../hooks/motion';
import NotFound from './NotFound';

export default function Product() {
  const { id } = useParams();
  const p = getProduct(id);
  if (!p) return <NotFound />;
  return <ProductView key={p.id} p={p} />;
}

function ProductView({ p }) {
  const { addToCart, favs, toggleFav, userReviews, addReview } = useShop();
  const nav = useNavigate();
  const [img, setImg] = useState(0);
  const [v, setV] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('desc');
  const [zoom, setZoom] = useState(null);
  const tabsRef = useRef(null);
  const fav = favs.includes(p.id);
  const variant = p.variants[v];
  const category = categories.find((c) => c.id === p.cat);
  const own = userReviews[p.id] || [];
  const list = [...own, ...baseReviews.filter((r) => r.pid === p.id).map((r) => ({ ...r, name: `${r.owner}, ${r.city}`, date: '' }))];
  const related = useMemo(() => products.filter((x) => x.id !== p.id && (x.cat === p.cat || x.pet === p.pet)).slice(0, 4), [p]);
  useGlobalReveal(p.id);

  useEffect(() => {
    document.title = `${p.name} — Mellow Pet`;
    return () => { document.title = 'Mellow Pet — усе для вашого улюбленця'; };
  }, [p]);

  const off = variant.old ? Math.round((1 - variant.price / variant.old) * 100) : 0;
  const onZoom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const goReviews = () => {
    setTab('reviews');
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="page product-page">
      <PageHead crumbs={[['Каталог', '/shop'], [category.title, `/shop?cat=${p.cat}`], [p.name]]} title="" />

      <div className="container pdp">
        <div className="gallery">
          <div
            className={`gallery__main ${zoom ? 'is-zoom' : ''}`}
            onMouseMove={onZoom}
            onMouseLeave={() => setZoom(null)}
            style={zoom ? { '--zx': `${zoom.x}%`, '--zy': `${zoom.y}%` } : undefined}
          >
            <Photo
              key={img}
              src={pexels(p.photos[img], 1100)}
              alt={`${p.name} — фото ${img + 1}`}
              eager
              fallback={<span className="gallery__art"><ProductArt art={p.art} /></span>}
              className="gallery__img"
            />
            <span className="product__tags">
              {p.badge && <span className={`tag ${p.badge === 'Новинка' ? 'tag--new' : ''}`}>{p.badge}</span>}
              {off > 0 && <span className="tag tag--sale">−{off}%</span>}
            </span>
            {p.photos.length > 1 && (
              <div className="gallery__nav">
                <button className="icon-btn" aria-label="Попереднє фото" onClick={() => setImg((img - 1 + p.photos.length) % p.photos.length)}><Icon name="arrowLeft" /></button>
                <button className="icon-btn" aria-label="Наступне фото" onClick={() => setImg((img + 1) % p.photos.length)}><Icon name="arrow" /></button>
              </div>
            )}
          </div>
          {p.photos.length > 1 && (
            <div className="gallery__thumbs" role="tablist" aria-label="Фото товару">
              {p.photos.map((ph, i) => (
                <button key={ph} role="tab" aria-selected={i === img} className={i === img ? 'is-on' : ''} onClick={() => setImg(i)} aria-label={`Фото ${i + 1}`}>
                  <Photo src={pexels(ph, 200)} alt="" fallback={<ProductArt art={p.art} />} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pdp__info">
          <div className="pdp__brand">
            <span>{p.brand}</span>
            <span className="pill">{petNames[p.pet]}</span>
            <span className="pill">{subcategories[p.sub]?.title}</span>
          </div>
          <h1 className="pdp__title">{p.name}</h1>
          <button className="pdp__rating" onClick={goReviews}>
            <Stars value={p.rating} /> <b>{p.rating}</b> <span>{p.reviews + own.length} відгуків</span>
          </button>

          <div className="pdp__price">
            <b>{formatPrice(variant.price * qty)}</b>
            {variant.old && <s>{formatPrice(variant.old * qty)}</s>}
            {off > 0 && <span className="tag tag--sale">−{off}%</span>}
          </div>
          <p className="pdp__stock"><span className="dot" /> В наявності · відправимо сьогодні</p>

          {p.variants.length > 1 && (
            <fieldset className="pdp__variants">
              <legend>Фасування / розмір</legend>
              <div className="chip-row">
                {p.variants.map((x, i) => (
                  <button key={x.label} className={`chip chip--lg ${v === i ? 'is-on' : ''}`} onClick={() => setV(i)} aria-pressed={v === i}>
                    {x.label} <small>{formatPrice(x.price)}</small>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="pdp__buy">
            <div className="qty qty--lg">
              <button aria-label="Менше" onClick={() => setQty((n) => Math.max(1, n - 1))}><Icon name="minus" size={18} /></button>
              <span aria-live="polite">{qty}</span>
              <button aria-label="Більше" onClick={() => setQty((n) => Math.min(99, n + 1))}><Icon name="plus" size={18} /></button>
            </div>
            <button className="btn btn--dark btn--grow" onClick={(e) => addToCart(p.id, qty, e.currentTarget, v)}>
              <Icon name="bag" size={20} /> Додати в кошик
            </button>
            <button className={`icon-btn icon-btn--outline icon-btn--lg fav-btn ${fav ? 'is-on' : ''}`} aria-pressed={fav} aria-label={fav ? 'Прибрати з обраного' : 'В обране'} onClick={() => toggleFav(p.id)}>
              <Icon name="heart" />
            </button>
          </div>
          <button className="btn btn--ghost btn--block" onClick={() => { addToCart(p.id, qty, null, v); nav('/checkout'); }}>Купити в один клік</button>

          <ul className="pdp__perks">
            <li><Icon name="truck" size={20} /> <span><b>Доставка 1–2 дні</b> Безкоштовно від {formatPrice(FREE_SHIPPING)}</span></li>
            <li><Icon name="return" size={20} /> <span><b>14 днів на повернення</b> Якщо товар не підійшов улюбленцю</span></li>
            <li><Icon name="shield" size={20} /> <span><b>Оригінальна продукція</b> Напряму від виробників</span></li>
          </ul>
        </div>
      </div>

      <section className="container pdp-tabs" ref={tabsRef}>
        <div className="tabs" role="tablist" aria-label="Інформація про товар">
          {[['desc', 'Опис'], ['specs', 'Характеристики'], ['reviews', `Відгуки (${list.length})`]].map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>
          ))}
        </div>
        <div className="tab-panel" role="tabpanel">
          {tab === 'desc' && (
            <div className="prose">
              <p>{p.text}</p>
              <p>Усі товари Mellow Pet ми перевіряємо разом із ветеринарами та власниками тварин. Якщо сумніваєтеся з вибором — напишіть нам, і консультант допоможе підібрати варіант саме для вашого улюбленця.</p>
            </div>
          )}
          {tab === 'specs' && (
            <dl className="specs">
              {[['Бренд', p.brand], ['Для кого', petNames[p.pet]], ['Категорія', subcategories[p.sub]?.title], ...p.specs, ['Фасування', p.variants.map((x) => x.label).join(', ')]].map(([k, val]) => (
                <div key={k}><dt>{k}</dt><dd>{val}</dd></div>
              ))}
            </dl>
          )}
          {tab === 'reviews' && <Reviews list={list} onAdd={(r) => addReview(p.id, r)} />}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section container">
          <div className="section-head"><div><p className="eyebrow">Вам також сподобається</p><h2 className="h2">Схожі товари</h2></div>
            <Link to={`/shop?cat=${p.cat}`} className="link-under">Усі в категорії</Link></div>
          <div className="grid grid--4">
            {related.map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function Reviews({ list, onAdd }) {
  const [form, setForm] = useState({ name: '', rating: 5, text: '' });
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setErr('Вкажіть ім’я');
    if (form.text.trim().length < 10) return setErr('Напишіть хоча б кілька слів (від 10 символів)');
    setErr('');
    onAdd({ name: form.name.trim(), rating: form.rating, text: form.text.trim() });
    setForm({ name: '', rating: 5, text: '' });
    setSent(true);
  };
  return (
    <div className="reviews-block">
      <ul className="review-list">
        {list.length === 0 && <li className="muted">Відгуків ще немає — будьте першими!</li>}
        {list.map((r) => (
          <li key={r.id} className="review-item">
            <div className="review-item__top"><b>{r.name}</b><Stars value={r.rating} size={14} />{r.date && <small>{r.date}</small>}</div>
            <p>{r.text}</p>
          </li>
        ))}
      </ul>
      <form className="review-form" onSubmit={submit} noValidate>
        <h3>Залишити відгук</h3>
        {sent && <p className="form-ok"><Paw size={16} /> Дякуємо! Ваш відгук опубліковано.</p>}
        <label className="field"><span>Ваше ім’я</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <div className="field">
          <span>Оцінка</span>
          <div className="star-input" role="radiogroup" aria-label="Оцінка">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} role="radio" aria-checked={form.rating === n} aria-label={`${n} з 5`} className={n <= form.rating ? 'is-on' : ''} onClick={() => setForm({ ...form, rating: n })}>★</button>
            ))}
          </div>
        </div>
        <label className="field"><span>Відгук</span><textarea rows="4" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></label>
        {err && <p className="form-err-inline" role="alert">{err}</p>}
        <button className="btn btn--dark" type="submit">Надіслати відгук</button>
      </form>
    </div>
  );
}
