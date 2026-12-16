import { Link, useSearchParams } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import Icon, { Paw } from '../components/ui/Icon';
import { useShop } from '../context/ShopContext';
import { formatPrice } from '../data/catalog';

export default function Success() {
  const [params] = useSearchParams();
  const { orders, user } = useShop();
  const order = orders.find((o) => o.id === params.get('id'));

  if (!order) {
    return (
      <div className="page"><PageHead crumbs={[['Замовлення']]} title="Замовлення не знайдено" />
        <div className="container"><Link to="/shop" className="btn btn--dark">До каталогу</Link></div></div>
    );
  }
  return (
    <div className="page success">
      <div className="container success__inner">
        <div className="success__badge" aria-hidden="true"><Paw size={44} /><span className="success__check"><Icon name="check" size={22} /></span></div>
        <p className="eyebrow">Дякуємо за покупку!</p>
        <h1 className="page-title">Замовлення {order.id} прийнято</h1>
        <p className="page-lead">Ми надіслали підтвердження на <b>{order.customer.email}</b>. Менеджер зв’яжеться з вами протягом 15 хвилин у робочий час.</p>

        <div className="card success__card">
          <div className="success__grid">
            <div><small>Отримувач</small><b>{order.customer.name}</b><span>{order.customer.phone}</span></div>
            <div><small>Доставка</small><b>{order.delivery.method}</b><span>{order.delivery.city}, {order.delivery.place}</span></div>
            <div><small>Оплата</small><b>{order.payment}</b><span>{order.payment.includes('отриманні') ? 'Під час отримання' : 'Сплачено (демо)'}</span></div>
          </div>
          <ul className="success__items">
            {order.items.map((i) => (
              <li key={`${i.id}-${i.variant}`}><span>{i.name} <small>{i.variant} × {i.qty}</small></span><b>{formatPrice(i.price * i.qty)}</b></li>
            ))}
          </ul>
          <div className="summary__row"><span>Знижка</span><b>{order.totals.discount ? `−${formatPrice(order.totals.discount)}` : '—'}</b></div>
          <div className="summary__row"><span>Доставка</span><b>{order.totals.shipping ? formatPrice(order.totals.shipping) : 'Безкоштовно'}</b></div>
          <div className="summary__total"><span>Разом</span><b>{formatPrice(order.totals.grand)}</b></div>
        </div>

        <div className="success__actions">
          <Link to="/shop" className="btn btn--dark">Продовжити покупки <Icon name="arrow" size={18} /></Link>
          <Link to="/account" className="btn btn--ghost">{user ? 'Мої замовлення' : 'Створити акаунт'}</Link>
        </div>
      </div>
    </div>
  );
}
