import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../ui/Icon';
import { categories, pets, products, posts } from '../../data/catalog';
import ProductCard from '../shop/ProductCard';
import PostCard from '../shop/PostCard';
import imgNutrition from '../../assets/cat-nutrition.webp';
import imgGrooming from '../../assets/cat-grooming.webp';
import imgWellness from '../../assets/cat-wellness.webp';
import imgAccessories from '../../assets/cat-accessories.webp';
import imgDog from '../../assets/pet-dog.webp';
import imgCat from '../../assets/pet-cat.webp';
import imgSmall from '../../assets/pet-small.webp';
import imgBird from '../../assets/pet-bird.webp';
import { prefersReducedMotion } from '../../hooks/motion';

// Поява тексту по словах
export function SplitWords({ text, as: Tag = 'span', className = '' }) {
  return (
    <Tag className={`split ${className}`} data-reveal>
      {text.split(' ').map((w, i) => (
        <span key={i} className="split__w" style={{ '--d': `${i * 55}ms` }}>
          {w}&nbsp;
        </span>
      ))}
    </Tag>
  );
}

export function SectionHead({ id, eyebrow, title, accent, action, center }) {
  return (
    <div className={`section-head ${center ? 'section-head--center' : ''}`}>
      <div>
        {eyebrow && <p className="eyebrow" data-reveal>{eyebrow}</p>}
        <h2 className="h2" id={id}>
          <SplitWords text={title} />
          {accent && <em className="accent-word" data-reveal>{accent}</em>}
        </h2>
      </div>
      {action}
    </div>
  );
}

/* ——— Категорії ——— */
const catImages = { nutrition: imgNutrition, grooming: imgGrooming, wellness: imgWellness, accessories: imgAccessories };

export function Categories() {
  return (
    <section className="section container" id="categories" aria-labelledby="cats-title">
      <SectionHead
        id="cats-title"
        eyebrow="Категорії"
        title="Турбота в кожній дрібниці"
        action={<Link to="/shop" className="link-under">Увесь каталог</Link>}
      />
      <div className="cats">
        {categories.map((c, i) => (
          <Link key={c.id} to={`/shop?cat=${c.id}`} className="cat-card" data-reveal style={{ '--d': `${i * 80}ms` }}>
            <span className="cat-card__media">
              <img src={catImages[c.id]} alt="" loading="lazy" width="640" height="659" />
            </span>
            <span className="cat-card__body">
              <b>{c.title}</b>
              <span className="cat-card__text">{c.text}</span>
              <span className="cat-card__more">{c.more} <Icon name="arrow" size={16} /></span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ——— Про бренд ——— */
export function About() {
  const stats = [
    { n: 1200, suf: '+', label: 'Товарів у каталозі' },
    { n: 48, suf: ' год', label: 'Максимум на доставку' },
    { n: 25, suf: ' тис.', label: 'Щасливих хвостиків' },
  ];
  return (
    <section className="about section container" aria-labelledby="about-title">
      <p className="eyebrow center" data-reveal>Про Mellow Pet</p>
      <h2 id="about-title" className="h2 about__title">
        <SplitWords text="Все необхідне для щасливого життя" />{' '}
        <span className="accent-word" data-reveal>вашого улюбленця</span>
      </h2>
      <p className="about__text" data-reveal>
        Корми, іграшки, аксесуари та все необхідне для щасливого життя поруч.
      </p>
      <div className="stats">
        {stats.map((s, i) => (
          <div key={s.label} className="stat" data-reveal style={{ '--d': `${i * 90}ms` }}>
            <Counter to={s.n} suffix={s.suf} />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Counter({ to, suffix }) {
  const ref = useRef(null);
  const [v, setV] = useState(prefersReducedMotion() ? to : 0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / 1400);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <b ref={ref} className="stat__n">{v}{suffix}</b>;
}

/* ——— Для кого шукаєте? ——— */
const petImages = { dog: imgDog, cat: imgCat, small: imgSmall, bird: imgBird };
const plural = (n) => {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return 'товар';
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'товари';
  return 'товарів';
};

export function PetPicker() {
  const nav = useNavigate();
  const [active, setActive] = useState(null);
  const pick = (id) => {
    setActive(id);
    setTimeout(() => nav(`/shop?pet=${id}`), prefersReducedMotion() ? 0 : 420);
  };
  return (
    <section className="picker" aria-labelledby="picker-title">
      <div className="container picker__inner">
        <div className="picker__head">
          <p className="eyebrow eyebrow--light" data-reveal>Персональний підбір</p>
          <h2 id="picker-title" className="h2"><SplitWords text="Для кого шукаєте?" /></h2>
          <p className="picker__text" data-reveal>Оберіть улюбленця — покажемо лише те, що йому підходить.</p>
        </div>
        <div className="picker__grid" role="list">
          {pets.map((p, i) => (
            <button
              key={p.id}
              role="listitem"
              className={`pet-tile ${active === p.id ? 'is-picked' : ''}`}
              onClick={() => pick(p.id)}
              data-reveal
              style={{ '--d': `${i * 70}ms` }}
            >
              <span className="pet-tile__media"><img src={petImages[p.id]} alt="" loading="lazy" /></span>
              <span className="pet-tile__body">
                <b>{p.title}</b>
                <small>{p.count} {plural(p.count)}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ——— Популярні товари ——— */
export function Popular() {
  const track = useRef(null);
  const [filter, setFilter] = useState('all');
  const [edges, setEdges] = useState({ start: true, end: false });
  const list = products.filter((p) => p.badge || p.rating >= 4.8).filter((p) => filter === 'all' || p.pet === filter);

  const update = () => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  };
  useEffect(() => {
    update();
    track.current?.scrollTo({ left: 0 });
  }, [filter]);
  const scroll = (dir) => {
    const el = track.current;
    const card = el.querySelector('.product');
    el.scrollBy({ left: dir * (card ? card.offsetWidth + 20 : 300), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  return (
    <section className="section popular" aria-labelledby="pop-title">
      <div className="container">
        <SectionHead
          id="pop-title"
          eyebrow="Бестселери тижня"
          title="Улюбленці обирають"
          action={
            <div className="popular__controls">
              <div className="seg" role="tablist" aria-label="Фільтр за твариною">
                {[['all', 'Усі'], ['dog', 'Собаки'], ['cat', 'Коти']].map(([id, l]) => (
                  <button key={id} role="tab" aria-selected={filter === id} className={filter === id ? 'is-on' : ''} onClick={() => setFilter(id)}>{l}</button>
                ))}
              </div>
              <div className="arrows">
                <button className="icon-btn arrow-btn" aria-label="Попередні товари" disabled={edges.start} onClick={() => scroll(-1)}><Icon name="arrowLeft" /></button>
                <button className="icon-btn arrow-btn" aria-label="Наступні товари" disabled={edges.end} onClick={() => scroll(1)}><Icon name="arrow" /></button>
              </div>
            </div>
          }
        />
      </div>
      <div className="slider" ref={track} onScroll={update}>
        <div className="slider__track">
          {list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}

/* ——— Блог ——— */
export function Journal() {
  return (
    <section className="section container" aria-labelledby="blog-title">
      <SectionHead
        id="blog-title"
        eyebrow="Pet Journal"
        title="Поради для турботливих"
        action={<Link to="/blog" className="link-under">Усі статті</Link>}
      />
      <div className="posts">
        {posts.slice(0, 3).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}
      </div>
    </section>
  );
}
