import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import { CartLine, ShipBar } from '../components/layout/CartDrawer';
import PromoBox from '../components/shop/PromoBox';
import ProductCard from '../components/shop/ProductCard';
import Icon, { Paw } from '../components/ui/Icon';
import { useShop } from '../context/ShopContext';
import { products, formatPrice } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';

export default function Cart() {
  const { items, count, total, discount, promo, clearCart } = useShop();
  useGlobalReveal(items.length);
  const suggest = products.filter((p) => !items.some((i) => i.id === p.id) && p.badge).slice(0, 4);

  return (
    <div className="page">
      <PageHead crumbs={[['Кошик']]} title="Кошик" lead={count ? `${count} товар(ів) на суму ${formatPrice(total - discount)}` : undefined} />
      <div className="container">
        {items.length === 0 ? (
          <div className="empty">
            <Paw size={48} />
            <h2>Кошик порожній</h2>
            <p>Загляньте в каталог — там багато смачного й корисного.</p>
            <Link to="/shop" className="btn btn--dark">До каталогу <Icon name="arrow" size={18} /></Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="card">
              <ShipBar />
              <ul className="cart-list">{items.map((it) => <CartLine key={it.key} item={it} />)}</ul>
              <div className="cart-actions">
                <Link to="/shop" className="link-arrow"><Icon name="arrowLeft" size={16} /> Продовжити покупки</Link>
                <button className="link-under" onClick={clearCart}>Очистити кошик</button>
              </div>
            </div>
            <aside className="card summary">
              <h2>Разом</h2>
              <div className="summary__row"><span>Товари ({count})</span><b>{formatPrice(total)}</b></div>
              {promo && <div className="summary__row summary__row--accent"><span>Знижка {promo.code}</span><b>−{formatPrice(discount)}</b></div>}
              <div className="summary__row"><span>Доставка</span><span className="muted">на наступному кроці</span></div>
              <PromoBox />
              <div className="summary__total"><span>До сплати</span><b>{formatPrice(total - discount)}</b></div>
              <Link to="/checkout" className="btn btn--dark btn--block">Оформити замовлення <Icon name="arrow" size={18} /></Link>
              <p className="hint center">Оплата демонстраційна — гроші не списуються</p>
            </aside>
          </div>
        )}

        {suggest.length > 0 && (
          <section className="section">
            <div className="section-head"><div><p className="eyebrow">Часто купують разом</p><h2 className="h2">Додайте до замовлення</h2></div></div>
            <div className="grid grid--4">{suggest.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
