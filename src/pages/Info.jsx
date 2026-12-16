import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import { deliveryMethods, paymentMethods, formatPrice, FREE_SHIPPING } from '../data/catalog';

export function Delivery() {
  return (
    <div className="page">
      <PageHead crumbs={[['Доставка та оплата']]} title="Доставка та оплата" lead={`Безкоштовна доставка для замовлень від ${formatPrice(FREE_SHIPPING)}.`} />
      <div className="container prose-page">
        <div className="card">
          <h2>Способи доставки</h2>
          <table className="table">
            <thead><tr><th>Спосіб</th><th>Термін</th><th>Вартість</th></tr></thead>
            <tbody>{deliveryMethods.map((d) => <tr key={d.id}><td>{d.title}</td><td>{d.note}</td><td>{formatPrice(d.price)}</td></tr>)}</tbody>
          </table>
        </div>
        <div className="card">
          <h2>Оплата</h2>
          <ul className="list">{paymentMethods.map((p) => <li key={p.id}><b>{p.title}</b> — {p.note}</li>)}</ul>
        </div>
        <div className="card prose">
          <h2>Повернення</h2>
          <p>Ви можете повернути товар належної якості протягом 14 днів, якщо збережено упаковку й товарний вигляд. Корми та ласощі повертаються лише в закритій упаковці.</p>
          <p>Напишіть нам на <a href="mailto:hello@mellowpet.ua">hello@mellowpet.ua</a> — підкажемо, як оформити повернення. <Link to="/about#contact" className="link-under">Форма зворотного зв’язку</Link>.</p>
        </div>
      </div>
    </div>
  );
}

export function Privacy() {
  const sections = [
    ['Які дані ми збираємо', 'Ім’я, телефон, пошту й адресу доставки — лише для виконання замовлення.'],
    ['Як ми їх використовуємо', 'Для підтвердження та доставки замовлень, а також для розсилки, якщо ви на неї підписалися.'],
    ['Зберігання', 'Це демонстраційний проєкт: усі дані зберігаються лише у вашому браузері (localStorage) і нікуди не надсилаються.'],
    ['Ваші права', 'Ви можете будь-коли видалити дані, очистивши сховище браузера, або відписатися від розсилки.'],
  ];
  return (
    <div className="page">
      <PageHead crumbs={[['Політика конфіденційності']]} title="Політика конфіденційності" lead="Оновлено 1 грудня 2026 року." />
      <div className="container prose-page">
        {sections.map(([h, t]) => <div key={h} className="card prose"><h2>{h}</h2><p>{t}</p></div>)}
      </div>
    </div>
  );
}
