import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import Icon, { Paw } from '../ui/Icon';
import { megaMenu, products, formatPrice, pexels } from '../../data/catalog';
import Photo from '../ui/Photo';
import { useShop } from '../../context/ShopContext';
import ProductArt from '../art/ProductArt';
import { PawIcon } from './PawCursor';

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? 'logo--light' : ''}`} aria-label="Mellow Pet — на головну">
      <PawIcon size={30} className="logo__mark" />
      <span className="logo__text">Mellow Pet</span>
    </Link>
  );
}

const links = [
  { to: '/', label: 'Головна' },
  { to: '/categories', label: 'Категорії', mega: true },
  { to: '/about', label: 'Про нас' },
  { to: '/blog', label: 'Блог' },
];

export default function Header() {
  const { count, favs, bump, setCartOpen, cartIconRef } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [search, setSearch] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const megaTimer = useRef();
  const loc = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    setMobile(false);
    setMega(false);
    setSearch(false);
  }, [loc.pathname, loc.search]);

  useEffect(() => {
    document.body.style.overflow = mobile || search ? 'hidden' : '';
  }, [mobile, search]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setMega(false);
        setSearch(false);
        setMobile(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openMega = () => {
    clearTimeout(megaTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    megaTimer.current = setTimeout(() => setMega(false), 160);
  };

  return (
    <>
      <header className={`header ${scrolled ? 'is-scrolled' : ''} ${mega ? 'is-mega' : ''}`}>
        <div className="container"><div className="header__bar">
          <Logo />
          <nav className="nav" aria-label="Головна навігація">
            {links.map((l) =>
              l.mega ? (
                <div key={l.to} className="nav__mega-wrap" onMouseEnter={openMega} onMouseLeave={closeMega}>
                  <button
                    className={`nav__link ${mega ? 'is-active' : ''}`}
                    aria-expanded={mega}
                    aria-controls="mega-menu"
                    onClick={() => setMega((m) => !m)}
                  >
                    {l.label} <Icon name="chevron" size={14} />
                  </button>
                </div>
              ) : (
                <NavLink key={l.to} to={l.to} end className="nav__link">
                  {l.label}
                </NavLink>
              )
            )}
          </nav>
          <div className="header__actions">
            <button className="icon-btn" aria-label="Пошук" onClick={() => setSearch(true)}>
              <Icon name="search" />
            </button>
            <Link to="/account" className="icon-btn hide-sm" aria-label="Особистий кабінет">
              <Icon name="user" />
            </Link>
            <Link to="/wishlist" className="icon-btn hide-sm" aria-label={`Обране: ${favs.length}`}>
              <Icon name="heart" />
              {favs.length > 0 && <span className="badge badge--soft">{favs.length}</span>}
            </Link>
            <button
              ref={cartIconRef}
              className="icon-btn cart-btn"
              aria-label={`Кошик: ${count} товарів`}
              onClick={() => setCartOpen(true)}
            >
              <Icon name="bag" />
              <span key={bump} className={`badge ${count ? 'is-bump' : 'is-empty'}`}>{count}</span>
            </button>
            <button className="icon-btn header__burger" aria-label="Відкрити меню" onClick={() => setMobile(true)}>
              <Icon name="menu" />
            </button>
          </div>
        </div></div>

        {/* Мегаменю */}
        <div
          id="mega-menu"
          className={`mega ${mega ? 'is-open' : ''}`}
          onMouseEnter={openMega}
          onMouseLeave={closeMega}
          aria-hidden={!mega}
        >
          <div className="mega__inner container">
            <div className="mega__cols">
              {megaMenu.map((g) => (
                <div key={g.title} className="mega__col">
                  <h4><Link to={g.to} tabIndex={mega ? 0 : -1}>{g.title}</Link></h4>
                  <ul>
                    {g.items.map(([label, sub]) => (
                      <li key={sub}>
                        <Link to={`/shop?sub=${sub}`} tabIndex={mega ? 0 : -1}>{label}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link to="/shop?sub=beds" className="mega__promo" tabIndex={mega ? 0 : -1}>
              <span className="pill pill--light">Новинки грудня</span>
              <strong>Зимова колекція лежанок</strong>
              <span className="mega__promo-art"><ProductArt art={{ type: 'bed', c1: '#D3BC9C', c2: '#F1E6D7' }} /></span>
              <span className="link-arrow">Дивитися <Icon name="arrow" size={16} /></span>
            </Link>
          </div>
        </div>
      </header>

      {/* Мобільне меню */}
      <div className={`mobile-menu ${mobile ? 'is-open' : ''}`} aria-hidden={!mobile}>
        <div className="mobile-menu__top">
          <Logo />
          <button className="icon-btn" aria-label="Закрити меню" onClick={() => setMobile(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="mobile-menu__nav">
          {[...links.filter((l) => !l.mega), { to: '/shop', label: 'Каталог' }, { to: '/cart', label: 'Кошик' }].map((l, i) => (
            <Link key={l.to} to={l.to} style={{ '--i': i }}>{l.label}</Link>
          ))}
          <div className="mobile-menu__group">
            <p className="eyebrow">Категорії</p>
            {megaMenu.map((g) => (
              <div key={g.title} className={`acc ${openGroup === g.title ? 'is-open' : ''}`}>
                <button onClick={() => setOpenGroup(openGroup === g.title ? null : g.title)} aria-expanded={openGroup === g.title}>
                  {g.title} <Icon name="chevron" size={18} />
                </button>
                <div className="acc__body">
                  <div>
                    <Link to={g.to}>Усі товари розділу</Link>
                    {g.items.map(([label, sub]) => (
                      <Link key={sub} to={`/shop?sub=${sub}`}>{label}</Link>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </nav>
        <div className="mobile-menu__bottom">
          <Link to="/account" className="btn btn--ghost"><Icon name="user" size={18} /> Кабінет</Link>
          <Link to="/wishlist" className="btn btn--ghost"><Icon name="heart" size={18} /> Обране</Link>
        </div>
      </div>

      {search && <SearchOverlay onClose={() => setSearch(false)} />}
    </>
  );
}

function SearchOverlay({ onClose }) {
  const [q, setQ] = useState('');
  const submit = (e) => {
    e.preventDefault();
    onClose();
    nav(`/shop?q=${encodeURIComponent(q.trim())}`);
  };
  const inputRef = useRef(null);
  const nav = useNavigate();
  useEffect(() => { inputRef.current?.focus(); }, []);
  const res = q.trim()
    ? products.filter((p) => (p.name + ' ' + p.brand).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8)
    : products.filter((p) => p.badge === 'Хіт').slice(0, 4);
  return (
    <div className="search" role="dialog" aria-modal="true" aria-label="Пошук товарів" onClick={onClose}>
      <div className="search__panel" onClick={(e) => e.stopPropagation()}>
        <form className="search__field" onSubmit={submit} role="search">
          <Icon name="search" />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Корм, лежанка, іграшка…" aria-label="Пошуковий запит" />
          <button type="button" className="icon-btn" aria-label="Закрити пошук" onClick={onClose}><Icon name="close" /></button>
        </form>
        <p className="search__label">{q ? `Знайдено: ${res.length}` : 'Популярне зараз'}</p>
        <div className="search__results">
          {res.map((p) => (
            <button key={p.id} className="search__item" onClick={() => { onClose(); nav(`/product/${p.id}`); }}>
              <span className="search__thumb"><Photo src={pexels(p.photos[0], 160)} fallback={<ProductArt art={p.art} />} /></span>
              <span>
                <b>{p.name}</b>
                <small>{p.brand} · {formatPrice(p.price)}</small>
              </span>
            </button>
          ))}
          {q.trim() && res.length > 0 && (
            <button className="search__all" onClick={submit}>Усі результати в каталозі <Icon name="arrow" size={16} /></button>
          )}
          {!res.length && (
            <p className="search__empty"><Paw size={20} /> Нічого не знайшли. Спробуйте «корм» або «лежанка».</p>
          )}
        </div>
      </div>
    </div>
  );
}
