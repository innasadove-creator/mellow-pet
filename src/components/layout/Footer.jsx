import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Header';
import Icon, { Paw } from '../ui/Icon';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErr('Перевірте адресу електронної пошти');
      return;
    }
    setErr('');
    setDone(true);
  };

  return (
    <footer className="footer">
      <section className="newsletter container" data-reveal>
        <div className="newsletter__paws" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => <Paw key={i} size={22} style={{ '--i': i }} />)}
        </div>
        <p className="eyebrow eyebrow--light">Розсилка Mellow Pet</p>
        <h2 className="newsletter__title">
          Більше турботи. Більше хвостиків. <em>Більше радості.</em>
        </h2>
        <p className="newsletter__text">Поради ветеринарів, добірки новинок і −10% на перше замовлення. Без спаму — лише корисне.</p>
        {done ? (
          <p className="newsletter__ok" role="status"><Paw size={20} /> Дякуємо! Промокод <b>HELLOPAW</b> уже летить на {email}</p>
        ) : (
          <form className="newsletter__form" onSubmit={submit} noValidate>
            <label className="sr-only" htmlFor="nl-email">Електронна пошта</label>
            <input id="nl-email" type="email" placeholder="Ваш e-mail" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} aria-describedby="nl-err" />
            <button className="btn btn--accent" type="submit">Підписатися <Icon name="arrow" size={18} /></button>
            {err && <span id="nl-err" className="form-err">{err}</span>}
          </form>
        )}
      </section>

      <div className="footer__main container">
        <div className="footer__brand">
          <Logo light />
          <p>Сучасний простір товарів для домашніх улюбленців: якість, турбота, комфорт і стиль в одному місці.</p>
          <div className="footer__social">
            {['instagram', 'facebook', 'telegram', 'tiktok'].map((s) => (
              <a key={s} href="#" className="icon-btn icon-btn--outline" aria-label={s}><Icon name={s} size={18} /></a>
            ))}
          </div>
        </div>
        <div className="footer__col">
          <h4>Магазин</h4>
          <Link to="/shop">Каталог</Link><Link to="/about">Про бренд</Link><Link to="/blog">Блог</Link><Link to="/account">Особистий кабінет</Link><Link to="/wishlist">Обране</Link><Link to="/delivery">Доставка та оплата</Link>
        </div>
        <div className="footer__col">
          <h4>Категорії</h4>
          <Link to="/shop?cat=nutrition">Корми та ласощі</Link><Link to="/shop?cat=grooming">Догляд і гігієна</Link><Link to="/shop?cat=wellness">Здоров’я</Link><Link to="/shop?cat=accessories">Аксесуари</Link>
        </div>
        <div className="footer__col">
          <h4>Контакти</h4>
          <a href="tel:+380800300500"><Icon name="phone" size={16} /> 0 800 300 500</a>
          <a href="mailto:hello@mellowpet.ua"><Icon name="mail" size={16} /> hello@mellowpet.ua</a>
          <span><Icon name="pin" size={16} /> Київ, вул. Хвостата, 12</span>
          <span className="muted">Щодня 9:00–21:00</span>
        </div>
      </div>
      <div className="footer__bottom container">
        <span>© 2026 Mellow Pet. Демонстраційний проєкт для портфоліо. Фото товарів і статей — <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer">Pexels</a>.</span>
        <div>
          <Link to="/delivery">Доставка та оплата</Link>
          <Link to="/privacy">Політика конфіденційності</Link>
        </div>
      </div>
    </footer>
  );
}
