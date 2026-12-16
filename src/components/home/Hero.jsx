import { Link } from 'react-router-dom';
import PetsGaze from './PetsGaze';
import Icon from '../ui/Icon';
import { useMagnetic } from '../../hooks/motion';

const TITLE = 'Зоомагазин';

const features = [
  { icon: 'truck', label: ['Швидка', 'доставка'] },
  { icon: 'card', label: ['Безпечна', 'оплата'] },
  { icon: 'headset', label: ['Турботлива', 'підтримка'] },
];

export default function Hero() {
  const primary = useMagnetic(0.18);
  const secondary = useMagnetic(0.18);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <h1 id="hero-title" className="hero__title">
          <span className="sr-only">Зоомагазин Mellow Pet — все для ваших улюбленців</span>
          <span className="hero__word" aria-hidden="true">
            {[...TITLE].map((ch, i) => (
              <span key={i} className="hero__char" style={{ '--i': i }}>{ch}</span>
            ))}
          </span>
        </h1>

        <div className="hero__stage">
          <PetsGaze />
        </div>

        <div className="hero__bottom">
          <div className="hero__text">
            <p className="hero__kicker">Все для ваших улюбленців</p>
            <p className="hero__lead">Корми, іграшки, аксесуари та все необхідне для щасливого життя поруч.</p>
            <div className="hero__actions">
              <Link ref={primary} to="/shop" className="hbtn hbtn--dark">
                <span>До покупок</span>
                <Icon name="arrow" size={18} className="hbtn__arrow" />
              </Link>
              <Link ref={secondary} to="/categories" className="hbtn hbtn--light">
                <span>Категорії</span>
              </Link>
            </div>
          </div>

          <ul className="hero__features" aria-label="Переваги магазину">
            {features.map((f) => (
              <li key={f.icon}>
                <Icon name={f.icon} size={26} />
                <span>{f.label[0]}<br />{f.label[1]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
