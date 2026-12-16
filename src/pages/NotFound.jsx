import { Link } from 'react-router-dom';
import Icon, { Paw } from '../components/ui/Icon';
import catSit from '../assets/cat-sit.webp';

export default function NotFound() {
  return (
    <section className="soon container">
      <img src={catSit} alt="" className="soon__cat" />
      <p className="eyebrow"><Paw size={14} /> Помилка 404</p>
      <h1 className="page-title">Котик загубив цю сторінку</h1>
      <p className="muted">Можливо, посилання застаріло. Повертайтеся на головну або загляньте в каталог.</p>
      <div className="hero__actions">
        <Link to="/" className="btn btn--dark">На головну</Link>
        <Link to="/shop" className="btn btn--ghost">До каталогу <Icon name="arrow" size={18} /></Link>
      </div>
    </section>
  );
}
