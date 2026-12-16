import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import PromoBox from '../components/shop/PromoBox';
import Photo from '../components/ui/Photo';
import ProductArt from '../components/art/ProductArt';
import Icon from '../components/ui/Icon';
import { useShop } from '../context/ShopContext';
import { cities, deliveryMethods, paymentMethods, formatPrice, pexels, FREE_SHIPPING } from '../data/catalog';

const PHONE_RE = /^\+?380\d{9}$/;
const EMAIL_RE = /^\S+@\S+\.\S+$/;
const digits = (s) => s.replace(/\D/g, '');

// +380 (67) 123 45 67
const formatPhone = (raw) => {
  let d = digits(raw);
  if (d.startsWith('0')) d = `38${d}`;
  if (!d.startsWith('380')) d = `380${d}`.slice(0, 12);
  d = d.slice(0, 12);
  const p = [d.slice(0, 3), d.slice(3, 5), d.slice(5, 8), d.slice(8, 10), d.slice(10, 12)];
  let out = `+${p[0]}`;
  if (p[1]) out += ` (${p[1]}`;
  if (p[1].length === 2) out += ')';
  if (p[2]) out += ` ${p[2]}`;
  if (p[3]) out += ` ${p[3]}`;
  if (p[4]) out += ` ${p[4]}`;
  return out;
};
const formatCard = (raw) => digits(raw).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const formatExp = (raw) => {
  const d = digits(raw).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export default function Checkout() {
  const { items, count, total, discount, promo, user, placeOrder } = useShop();
  const nav = useNavigate();
  const [f, setF] = useState({
    name: user?.name || '', phone: user?.phone || '', email: user?.email || '',
    city: user?.city || 'Київ', delivery: 'np', branch: '', address: '',
    payment: 'card', card: '', exp: '', cvc: '', comment: '', call: false, agree: true,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const clearErr = (k) => setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  const set = (k) => (e) => {
    clearErr(k);
    setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  };

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const method = deliveryMethods.find((d) => d.id === f.delivery);
  const subtotal = total - discount;
  const shipping = subtotal >= FREE_SHIPPING ? 0 : method.price;
  const grand = subtotal + shipping;

  const validate = () => {
    const e = {};
    if (f.name.trim().split(/\s+/).length < 2) e.name = 'Вкажіть ім’я та прізвище';
    if (!PHONE_RE.test(digits(f.phone))) e.phone = 'Номер у форматі +380 XX XXX XX XX';
    if (!EMAIL_RE.test(f.email)) e.email = 'Перевірте адресу пошти';
    if (f.delivery === 'courier' || f.delivery === 'ukr') {
      if (f.address.trim().length < 5) e.address = 'Вкажіть вулицю, будинок і квартиру';
    } else if (!digits(f.branch)) e.branch = 'Вкажіть номер відділення чи поштомата';
    if (f.payment === 'card') {
      if (digits(f.card).length !== 16) e.card = '16 цифр номера картки';
      const [mm, yy] = f.exp.split('/');
      if (!(+mm >= 1 && +mm <= 12 && yy?.length === 2)) e.exp = 'ММ/РР';
      if (digits(f.cvc).length !== 3) e.cvc = '3 цифри';
    }
    if (!f.agree) e.agree = 'Потрібна згода з умовами';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = document.querySelector(`[name="${Object.keys(e)[0]}"]`);
      first?.focus();
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(true);
    // імітація запиту до платіжної системи
    setTimeout(() => {
      const order = placeOrder({
        items: items.map((i) => ({ id: i.id, name: i.product.name, variant: i.variant.label, qty: i.qty, price: i.price, photo: i.product.photos[0] })),
        totals: { subtotal: total, discount, shipping, grand },
        promo: promo?.code || null,
        customer: { name: f.name.trim(), phone: f.phone, email: f.email.trim() },
        delivery: { method: method.title, city: f.city, place: f.delivery === 'courier' || f.delivery === 'ukr' ? f.address : `№ ${digits(f.branch)}` },
        payment: paymentMethods.find((p) => p.id === f.payment).title,
        comment: f.comment,
      });
      setDone(true);
      nav(`/checkout/success?id=${order.id}`, { replace: true });
    }, 1100);
  };

  const err = (k) => errors[k] && <span className="field__err" role="alert">{errors[k]}</span>;
  const cls = (k) => `field ${errors[k] ? 'is-error' : ''}`;
  const steps = useMemo(() => [
    ['Контакти', f.name && f.phone && f.email],
    ['Доставка', f.branch || f.address],
    ['Оплата', f.payment !== 'card' || digits(f.card).length === 16],
  ], [f]);

  if (!items.length && !done) return <Navigate to="/cart" replace />;

  return (
    <div className="page checkout">
      <PageHead crumbs={[['Кошик', '/cart'], ['Оформлення']]} title="Оформлення замовлення">
        <ol className="steps">
          {steps.map(([l, ok], i) => <li key={l} className={ok ? 'is-done' : ''}><span>{ok ? <Icon name="check" size={14} /> : i + 1}</span>{l}</li>)}
        </ol>
      </PageHead>

      <form className="container checkout__layout" onSubmit={submit} noValidate>
        <div className="checkout__forms">
          <section className="card form-card">
            <h2><span className="num">1</span> Контактні дані</h2>
            {!user && <p className="hint">Вже купували? <Link to="/account" className="link-under">Увійдіть</Link>, щоб заповнити автоматично.</p>}
            <div className="form-grid">
              <label className={cls('name')}><span>Ім’я та прізвище</span><input name="name" autoComplete="name" value={f.name} onChange={set('name')} placeholder="Олена Коваль" />{err('name')}</label>
              <label className={cls('phone')}><span>Телефон</span><input name="phone" type="tel" autoComplete="tel" inputMode="tel" value={f.phone} onChange={(e) => clearErr('phone') || setF((s) => ({ ...s, phone: e.target.value ? formatPhone(e.target.value) : '' }))} placeholder="+380 (67) 123 45 67" />{err('phone')}</label>
              <label className={`${cls('email')} span-2`}><span>Електронна пошта</span><input name="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} placeholder="you@example.com" />{err('email')}</label>
            </div>
          </section>

          <section className="card form-card">
            <h2><span className="num">2</span> Доставка</h2>
            <label className="field"><span>Місто</span>
              <span className="select select--block">
                <select name="city" value={f.city} onChange={set('city')}>{cities.map((c) => <option key={c}>{c}</option>)}</select>
                <Icon name="chevron" size={16} />
              </span>
            </label>
            <div className="radio-cards">
              {deliveryMethods.map((d) => (
                <label key={d.id} className={`radio-card ${f.delivery === d.id ? 'is-on' : ''}`}>
                  <input type="radio" name="delivery" value={d.id} checked={f.delivery === d.id} onChange={set('delivery')} />
                  <span className="radio-card__dot" aria-hidden="true" />
                  <span className="radio-card__body"><b>{d.title}</b><small>{d.note}</small></span>
                  <span className="radio-card__price">{subtotal >= FREE_SHIPPING ? 'Безкоштовно' : formatPrice(d.price)}</span>
                </label>
              ))}
            </div>
            {f.delivery === 'courier' || f.delivery === 'ukr' ? (
              <label className={cls('address')}><span>Адреса</span><input name="address" autoComplete="street-address" value={f.address} onChange={set('address')} placeholder="вул. Хвостата, 12, кв. 5" />{err('address')}</label>
            ) : (
              <label className={cls('branch')}><span>{f.delivery === 'npbox' ? 'Номер поштомата' : 'Номер відділення'}</span><input name="branch" inputMode="numeric" value={f.branch} onChange={set('branch')} placeholder="Наприклад, 24" />{err('branch')}</label>
            )}
          </section>

          <section className="card form-card">
            <h2><span className="num">3</span> Оплата</h2>
            <div className="radio-cards">
              {paymentMethods.map((p) => (
                <label key={p.id} className={`radio-card ${f.payment === p.id ? 'is-on' : ''}`}>
                  <input type="radio" name="payment" value={p.id} checked={f.payment === p.id} onChange={set('payment')} />
                  <span className="radio-card__dot" aria-hidden="true" />
                  <span className="radio-card__body"><b>{p.title}</b><small>{p.note}</small></span>
                  <Icon name={p.id === 'cod' ? 'box' : 'card'} size={22} />
                </label>
              ))}
            </div>
            {f.payment === 'card' && (
              <div className="card-form">
                <div className="card-preview" aria-hidden="true">
                  <span className="card-preview__chip" />
                  <span className="card-preview__num">{f.card || '•••• •••• •••• ••••'}</span>
                  <span className="card-preview__row"><span>{f.name.toUpperCase() || 'ІМ’Я ВЛАСНИКА'}</span><span>{f.exp || 'ММ/РР'}</span></span>
                </div>
                <div className="form-grid form-grid--card">
                  <label className={`${cls('card')} span-2`}><span>Номер картки</span><input name="card" inputMode="numeric" autoComplete="cc-number" value={f.card} onChange={(e) => clearErr('card') || setF((s) => ({ ...s, card: formatCard(e.target.value) }))} placeholder="4242 4242 4242 4242" />{err('card')}</label>
                  <label className={cls('exp')}><span>Термін</span><input name="exp" inputMode="numeric" autoComplete="cc-exp" value={f.exp} onChange={(e) => clearErr('exp') || setF((s) => ({ ...s, exp: formatExp(e.target.value) }))} placeholder="ММ/РР" />{err('exp')}</label>
                  <label className={cls('cvc')}><span>CVC</span><input name="cvc" inputMode="numeric" autoComplete="cc-csc" maxLength="3" value={f.cvc} onChange={(e) => clearErr('cvc') || setF((s) => ({ ...s, cvc: digits(e.target.value).slice(0, 3) }))} placeholder="123" />{err('cvc')}</label>
                </div>
                <p className="hint"><Icon name="shield" size={14} /> Демонстраційна оплата: дані картки нікуди не надсилаються.</p>
              </div>
            )}
            <label className="field"><span>Коментар до замовлення</span><textarea name="comment" rows="3" value={f.comment} onChange={set('comment')} placeholder="Наприклад: зателефонуйте за годину до доставки" /></label>
            <label className="check"><input type="checkbox" checked={f.call} onChange={set('call')} /><span className="check__box" aria-hidden="true"><Icon name="check" size={14} /></span>Не телефонуйте мені для підтвердження</label>
            <label className={`check ${errors.agree ? 'is-error' : ''}`}><input type="checkbox" name="agree" checked={f.agree} onChange={set('agree')} /><span className="check__box" aria-hidden="true"><Icon name="check" size={14} /></span>Погоджуюсь з <Link to="/delivery" className="link-under">умовами доставки</Link> та <Link to="/privacy" className="link-under">політикою конфіденційності</Link></label>
            {err('agree')}
          </section>
        </div>

        <aside className="card summary checkout__summary">
          <h2>Ваше замовлення</h2>
          <ul className="mini-lines">
            {items.map((i) => (
              <li key={i.key}>
                <span className="mini-lines__img"><Photo src={pexels(i.product.photos[0], 160)} alt="" fallback={<ProductArt art={i.product.art} />} /><em>{i.qty}</em></span>
                <span className="mini-lines__name">{i.product.name}<small>{i.variant.label}</small></span>
                <b>{formatPrice(i.price * i.qty)}</b>
              </li>
            ))}
          </ul>
          <PromoBox />
          <div className="summary__row"><span>Товари ({count})</span><b>{formatPrice(total)}</b></div>
          {promo && <div className="summary__row summary__row--accent"><span>Знижка {promo.code}</span><b>−{formatPrice(discount)}</b></div>}
          <div className="summary__row"><span>Доставка</span><b>{shipping ? formatPrice(shipping) : 'Безкоштовно'}</b></div>
          <div className="summary__total"><span>До сплати</span><b>{formatPrice(grand)}</b></div>
          <button className={`btn btn--dark btn--block ${busy ? 'is-busy' : ''}`} type="submit" disabled={busy}>
            {busy ? <><span className="spinner" aria-hidden="true" /> Обробляємо…</> : <>Підтвердити замовлення <Icon name="arrow" size={18} /></>}
          </button>
        </aside>
      </form>
    </div>
  );
}
