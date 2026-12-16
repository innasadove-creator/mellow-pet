import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useShop } from '../../context/ShopContext';
import { formatPrice, pexels, FREE_SHIPPING } from '../../data/catalog';
import ProductArt from '../art/ProductArt';
import Photo from '../ui/Photo';
import Icon, { Paw } from '../ui/Icon';

export function CartLine({ item, compact = false }) {
  const { setQty, removeFromCart, setCartOpen } = useShop();
  const { key, qty, product, variant, price } = item;
  return (
    <li className={`line ${compact ? 'line--compact' : ''}`}>
      <Link to={`/product/${product.id}`} className="line__thumb" onClick={() => setCartOpen(false)}>
        <Photo src={pexels(product.photos[0], 200)} alt="" fallback={<ProductArt art={product.art} />} />
      </Link>
      <div className="line__info">
        <Link to={`/product/${product.id}`} onClick={() => setCartOpen(false)}><b>{product.name}</b></Link>
        <small>{variant.label} · {formatPrice(price)}</small>
        <div className="qty">
          <button aria-label="Зменшити кількість" onClick={() => setQty(key, qty - 1)}><Icon name="minus" size={16} /></button>
          <span aria-live="polite">{qty}</span>
          <button aria-label="Збільшити кількість" onClick={() => setQty(key, qty + 1)}><Icon name="plus" size={16} /></button>
        </div>
      </div>
      <div className="line__side">
        <b>{formatPrice(price * qty)}</b>
        <button className="icon-btn icon-btn--sm" aria-label={`Видалити «${product.name}»`} onClick={() => removeFromCart(key)}>
          <Icon name="trash" size={18} />
        </button>
      </div>
    </li>
  );
}

export function ShipBar() {
  const { total, discount } = useShop();
  const sum = total - discount;
  const left = Math.max(0, FREE_SHIPPING - sum);
  return (
    <div className="ship-bar">
      <p>{left > 0 ? <>До безкоштовної доставки: <b>{formatPrice(left)}</b></> : <b>Доставка безкоштовна 🎉</b>}</p>
      <div className="ship-bar__track"><span style={{ width: `${Math.min(100, (sum / FREE_SHIPPING) * 100)}%` }} /></div>
    </div>
  );
}

export default function CartDrawer() {
  const { items, total, discount, promo, cartOpen, setCartOpen } = useShop();
  const { pathname } = useLocation();
  useEffect(() => { setCartOpen(false); }, [pathname, setCartOpen]);
  useEffect(() => {
    if (!cartOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setCartOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, setCartOpen]);

  return (
    <div className={`drawer ${cartOpen ? 'is-open' : ''}`} aria-hidden={!cartOpen}>
      <div className="drawer__backdrop" onClick={() => setCartOpen(false)} />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-label="Кошик">
        <div className="drawer__head">
          <h3>Кошик</h3>
          <button className="icon-btn" aria-label="Закрити кошик" onClick={() => setCartOpen(false)}>
            <Icon name="close" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <Paw size={48} />
            <p>Тут поки порожньо.<br />Ваш улюбленець чекає на подарунок!</p>
            <Link to="/shop" className="btn btn--dark" onClick={() => setCartOpen(false)}>До каталогу</Link>
          </div>
        ) : (
          <>
            <ShipBar />
            <ul className="drawer__list">
              {items.map((it) => <CartLine key={it.key} item={it} />)}
            </ul>
            <div className="drawer__foot">
              {promo && <div className="drawer__row"><span>Промокод {promo.code}</span><b>−{formatPrice(discount)}</b></div>}
              <div className="drawer__total"><span>Разом</span><b>{formatPrice(total - discount)}</b></div>
              <Link to="/checkout" className="btn btn--dark btn--block">
                Оформити замовлення <Icon name="arrow" size={18} />
              </Link>
              <Link to="/cart" className="btn btn--ghost btn--block">Перейти в кошик</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
