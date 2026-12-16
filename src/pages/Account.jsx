import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import Photo from '../components/ui/Photo';
import Icon, { Paw } from '../components/ui/Icon';
import { useShop } from '../context/ShopContext';
import { formatPrice, pexels, cities, petNames } from '../data/catalog';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export default function Account() {
  const { user } = useShop();
  return (
    <div className="page">
      <PageHead crumbs={[['Особистий кабінет']]} title={user ? `Привіт, ${user.name.split(' ')[0]}!` : 'Особистий кабінет'} lead={user ? 'Тут ваші замовлення, профіль і улюбленці.' : 'Увійдіть, щоб відстежувати замовлення та швидше оформлювати покупки.'} />
      <div className="container">{user ? <Dashboard /> : <Auth />}</div>
    </div>
  );
}

function Auth() {
  const { login, register } = useShop();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (mode === 'register' && f.name.trim().length < 2) er.name = 'Вкажіть ім’я';
    if (!EMAIL_RE.test(f.email)) er.email = 'Перевірте пошту';
    if (f.password.length < 6) er.password = 'Мінімум 6 символів';
    setErrors(er);
    if (Object.keys(er).length) return;
    const res = mode === 'login' ? login(f) : register(f);
    if (!res.ok) setMsg(res.message);
  };

  return (
    <div className="auth">
      <div className="card auth__card">
        <div className="seg seg--block" role="tablist">
          <button role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-on' : ''} onClick={() => { setMode('login'); setMsg(''); }}>Вхід</button>
          <button role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-on' : ''} onClick={() => { setMode('register'); setMsg(''); }}>Реєстрація</button>
        </div>
        <form onSubmit={submit} noValidate className="auth__form">
          {mode === 'register' && (
            <label className={`field ${errors.name ? 'is-error' : ''}`}><span>Ім’я</span><input autoComplete="name" value={f.name} onChange={set('name')} />{errors.name && <span className="field__err">{errors.name}</span>}</label>
          )}
          <label className={`field ${errors.email ? 'is-error' : ''}`}><span>Пошта</span><input type="email" autoComplete="email" value={f.email} onChange={set('email')} />{errors.email && <span className="field__err">{errors.email}</span>}</label>
          <label className={`field ${errors.password ? 'is-error' : ''}`}><span>Пароль</span><input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={f.password} onChange={set('password')} />{errors.password && <span className="field__err">{errors.password}</span>}</label>
          {msg && <p className="form-err-inline" role="alert">{msg}</p>}
          <button className="btn btn--dark btn--block" type="submit">{mode === 'login' ? 'Увійти' : 'Створити акаунт'}</button>
          <p className="hint center">Демо-акаунт: дані зберігаються лише у вашому браузері.</p>
        </form>
      </div>
      <div className="auth__perks">
        <h2 className="h2">Навіщо акаунт?</h2>
        <ul>
          <li><Icon name="box" size={22} /> Історія замовлень і статуси доставки</li>
          <li><Icon name="heart" size={22} /> Обране на будь-якому пристрої</li>
          <li><Icon name="truck" size={22} /> Оформлення в один клік — дані підставляються самі</li>
          <li><Paw size={22} /> Профіль улюбленця й персональні добірки</li>
        </ul>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, orders, favs, logout, updateProfile } = useShop();
  const [tab, setTab] = useState('orders');
  const mine = orders.filter((o) => o.email === user.email);
  return (
    <div className="dash">
      <nav className="dash__nav card" aria-label="Розділи кабінету">
        <div className="dash__user"><span className="avatar">{user.name[0]}</span><span><b>{user.name}</b><small>{user.email}</small></span></div>
        {[['orders', 'Мої замовлення', 'box', mine.length], ['profile', 'Профіль', 'user'], ['pet', 'Мій улюбленець', 'paw']].map(([k, l, ic, n]) => (
          <button key={k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>
            {ic === 'paw' ? <Paw size={18} /> : <Icon name={ic} size={18} />} {l} {n > 0 && <small>{n}</small>}
          </button>
        ))}
        <Link to="/wishlist"><Icon name="heart" size={18} /> Обране {favs.length > 0 && <small>{favs.length}</small>}</Link>
        <button onClick={logout} className="dash__logout"><Icon name="logout" size={18} /> Вийти</button>
      </nav>
      <section className="dash__main">
        {tab === 'orders' && <Orders list={mine} />}
        {tab === 'profile' && <Profile user={user} onSave={updateProfile} />}
        {tab === 'pet' && <PetProfile user={user} onSave={updateProfile} />}
      </section>
    </div>
  );
}

function Orders({ list }) {
  const [open, setOpen] = useState(list[0]?.id);
  if (!list.length) {
    return (
      <div className="empty card">
        <Paw size={40} />
        <h2>Замовлень ще немає</h2>
        <p>Час порадувати улюбленця!</p>
        <Link to="/shop" className="btn btn--dark">До каталогу</Link>
      </div>
    );
  }
  return (
    <ul className="orders">
      {list.map((o) => (
        <li key={o.id} className={`card order ${open === o.id ? 'is-open' : ''}`}>
          <button className="order__head" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
            <span><b>{o.id}</b><small>{new Date(o.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' })}</small></span>
            <span className="status">{o.status}</span>
            <span className="order__thumbs">
              {o.items.slice(0, 3).map((i) => <Photo key={i.id + i.variant} src={pexels(i.photo, 120)} alt="" />)}
            </span>
            <b>{formatPrice(o.totals.grand)}</b>
            <Icon name="chevron" size={18} />
          </button>
          {open === o.id && (
            <div className="order__body">
              <ol className="track">
                {['Прийнято', 'Зібрано', 'В дорозі', 'Доставлено'].map((s, i) => <li key={s} className={i === 0 ? 'is-done' : ''}>{s}</li>)}
              </ol>
              <ul className="success__items">
                {o.items.map((i) => <li key={i.id + i.variant}><span>{i.name} <small>{i.variant} × {i.qty}</small></span><b>{formatPrice(i.price * i.qty)}</b></li>)}
              </ul>
              <p className="muted">{o.delivery.method}: {o.delivery.city}, {o.delivery.place} · {o.payment}</p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Profile({ user, onSave }) {
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', city: user.city || 'Київ' });
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  return (
    <form className="card form-card" onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <h2>Особисті дані</h2>
      <div className="form-grid">
        <label className="field"><span>Ім’я та прізвище</span><input value={f.name} onChange={set('name')} /></label>
        <label className="field"><span>Телефон</span><input type="tel" value={f.phone} onChange={set('phone')} placeholder="+380" /></label>
        <label className="field"><span>Пошта</span><input value={user.email} disabled /></label>
        <label className="field"><span>Місто</span><span className="select select--block"><select value={f.city} onChange={set('city')}>{cities.map((c) => <option key={c}>{c}</option>)}</select><Icon name="chevron" size={16} /></span></label>
      </div>
      <button className="btn btn--dark" type="submit">Зберегти</button>
    </form>
  );
}

function PetProfile({ user, onSave }) {
  const [f, setF] = useState({ petName: user.petName || '', petKind: user.petKind || 'dog' });
  return (
    <form className="card form-card" onSubmit={(e) => { e.preventDefault(); onSave(f); }}>
      <h2>Мій улюбленець</h2>
      <p className="hint">Підберемо товари саме для вашої тварини.</p>
      <label className="field"><span>Кличка</span><input value={f.petName} onChange={(e) => setF({ ...f, petName: e.target.value })} placeholder="Наприклад, Бублик" /></label>
      <div className="chip-row">
        {Object.entries(petNames).map(([k, l]) => (
          <button type="button" key={k} className={`chip chip--lg ${f.petKind === k ? 'is-on' : ''}`} onClick={() => setF({ ...f, petKind: k })}>{l}</button>
        ))}
      </div>
      <div className="form-actions">
        <button className="btn btn--dark" type="submit">Зберегти</button>
        <Link to={`/shop?pet=${f.petKind}`} className="btn btn--ghost">Товари для {f.petName || 'улюбленця'}</Link>
      </div>
    </form>
  );
}
