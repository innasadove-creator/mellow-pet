import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import Photo from '../components/ui/Photo';
import Icon, { Paw } from '../components/ui/Icon';
import { About as Stats } from '../components/home/Sections';
import { team, pexels } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';

const values = [
  ['leaf', 'Чесний склад', 'Читаємо етикетки за вас: жодних сумнівних барвників і «продуктів тваринного походження».'],
  ['shield', 'Перевірено ветеринарами', 'Кожну позицію в асортименті погоджує наша ветеринарна консультантка.'],
  ['truck', 'Швидко й дбайливо', 'Відправляємо в день замовлення, пакуємо без зайвого пластику.'],
  ['chat', 'Турбота без вихідних', 'Допомагаємо з вибором щодня з 9:00 до 21:00 — у чаті й телефоном.'],
];
const timeline = [
  ['2019', 'Маленька крамниця на Подолі', 'Почали з полиці кормів і великої любові до хвостатих.'],
  ['2021', 'Онлайн-магазин', 'Запустили сайт і доставку по всій Україні.'],
  ['2023', 'Власний бренд Hive Home', 'Лежанки й аксесуари, які ми шиємо в Україні.'],
  ['2026', '25 тисяч щасливих хвостиків', 'І ми тільки починаємо.'],
];

export default function About() {
  useGlobalReveal('about');
  return (
    <div className="page about-page">
      <PageHead crumbs={[['Про нас']]} title="" />
      <section className="container about-hero">
        <div className="about-hero__text">
          <p className="eyebrow">Про Mellow Pet</p>
          <h1 className="page-title">Ми робимо турботу про улюбленців <span className="accent-word">простою й приємною</span></h1>
          <p className="page-lead">Mellow Pet — український зоомагазин, де якість, комфорт і стиль поєднуються в кожній дрібниці. Ми самі власники собак і котів, тож добираємо лише те, що купили б своїм.</p>
          <div className="hero__actions">
            <Link to="/shop" className="hbtn hbtn--dark"><span>До покупок</span></Link>
            <Link to="/about#contact" className="hbtn hbtn--light"><span>Написати нам</span></Link>
          </div>
        </div>
        <div className="about-hero__img" data-reveal>
          <Photo src={pexels(29590680, 1000)} alt="Жінка грається із собакою на осінній прогулянці" eager />
          <span className="about-hero__badge"><Paw size={18} /> з 2019 року</span>
        </div>
      </section>

      <Stats />

      <section className="section container">
        <div className="section-head section-head--center"><div><p className="eyebrow">Наші цінності</p><h2 className="h2">У що ми віримо</h2></div></div>
        <div className="values">
          {values.map(([ic, t, d], i) => (
            <div key={t} className="value card" data-reveal style={{ '--d': `${i * 80}ms` }}>
              <span className="value__icon"><Icon name={ic} size={26} /></span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-head"><div><p className="eyebrow">Історія</p><h2 className="h2">Шлях Mellow Pet</h2></div></div>
        <ol className="timeline">
          {timeline.map(([y, t, d], i) => (
            <li key={y} data-reveal style={{ '--d': `${i * 90}ms` }}>
              <span className="timeline__year">{y}</span>
              <b>{t}</b>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section container">
        <div className="section-head"><div><p className="eyebrow">Команда</p><h2 className="h2">Люди (і хвости) за Mellow Pet</h2></div></div>
        <div className="team">
          {team.map((m, i) => (
            <figure key={m.name} className="member" data-reveal style={{ '--d': `${i * 80}ms` }}>
              <span className="member__img"><Photo src={pexels(m.photo, 600, 760)} alt={`${m.name} ${m.pet}`} /></span>
              <figcaption><b>{m.name}</b><span>{m.role}</span><small>{m.pet}</small></figcaption>
            </figure>
          ))}
        </div>
      </section>

      <ContactForm />
    </div>
  );
}

function ContactForm() {
  const [f, setF] = useState({ name: '', email: '', topic: 'Підбір товару', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Вкажіть ім’я';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Перевірте пошту';
    if (f.message.trim().length < 10) er.message = 'Опишіть питання трохи детальніше';
    setErrors(er);
    if (!Object.keys(er).length) setSent(true);
  };
  return (
    <section className="section container" id="contact">
      <div className="contact card">
        <div className="contact__info">
          <p className="eyebrow">Зворотний зв’язок</p>
          <h2 className="h2">Маєте питання? Напишіть нам</h2>
          <p className="muted">Відповідаємо протягом години в робочий час.</p>
          <ul className="contact__list">
            <li><Icon name="phone" size={20} /> <a href="tel:+380800300500">0 800 300 500</a></li>
            <li><Icon name="mail" size={20} /> <a href="mailto:hello@mellowpet.ua">hello@mellowpet.ua</a></li>
            <li><Icon name="pin" size={20} /> Київ, вул. Хвостата, 12</li>
            <li><Icon name="clock" size={20} /> Щодня 9:00–21:00</li>
          </ul>
        </div>
        {sent ? (
          <div className="contact__ok" role="status"><Paw size={40} /><h3>Дякуємо, {f.name.split(' ')[0]}!</h3><p>Ми отримали ваше повідомлення й скоро відповімо на {f.email}.</p></div>
        ) : (
          <form className="contact__form" onSubmit={submit} noValidate>
            <div className="form-grid">
              <label className={`field ${errors.name ? 'is-error' : ''}`}><span>Ім’я</span><input value={f.name} onChange={set('name')} />{errors.name && <span className="field__err">{errors.name}</span>}</label>
              <label className={`field ${errors.email ? 'is-error' : ''}`}><span>Пошта</span><input type="email" value={f.email} onChange={set('email')} />{errors.email && <span className="field__err">{errors.email}</span>}</label>
            </div>
            <label className="field"><span>Тема</span><span className="select select--block"><select value={f.topic} onChange={set('topic')}>{['Підбір товару', 'Моє замовлення', 'Повернення', 'Співпраця'].map((t) => <option key={t}>{t}</option>)}</select><Icon name="chevron" size={16} /></span></label>
            <label className={`field ${errors.message ? 'is-error' : ''}`}><span>Повідомлення</span><textarea rows="5" value={f.message} onChange={set('message')} />{errors.message && <span className="field__err">{errors.message}</span>}</label>
            <button className="btn btn--dark" type="submit">Надіслати <Icon name="arrow" size={18} /></button>
          </form>
        )}
      </div>
    </section>
  );
}
