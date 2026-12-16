import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon, { Paw, Stars } from '../ui/Icon';
import Photo from '../ui/Photo';
import ProductArt from '../art/ProductArt';
import { formatPrice, pexels } from '../../data/catalog';
import { useShop } from '../../context/ShopContext';

export default function ProductCard({ p, i = 0, reveal = true }) {
  const { addToCart, favs, toggleFav } = useShop();
  const [added, setAdded] = useState(false);
  const fav = favs.includes(p.id);
  const onAdd = (e) => {
    addToCart(p.id, 1, e.currentTarget, 0);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };
  const off = p.old ? Math.round((1 - p.price / p.old) * 100) : 0;
  return (
    <article className="product" {...(reveal ? { 'data-reveal': true } : {})} style={{ '--d': `${(i % 4) * 70}ms` }}>
      <div className="product__media">
        <span className="product__tags">
          {p.badge && <span className={`tag ${p.badge === 'Новинка' ? 'tag--new' : ''}`}>{p.badge}</span>}
          {off > 0 && <span className="tag tag--sale">−{off}%</span>}
        </span>
        <button className={`fav ${fav ? 'is-on' : ''}`} aria-pressed={fav} aria-label={fav ? 'Прибрати з обраного' : 'Додати в обране'} onClick={() => toggleFav(p.id)}>
          <Icon name="heart" size={20} />
        </button>
        <Link to={`/product/${p.id}`} className="product__art" aria-label={p.name}>
          <Photo
            src={p.photo}
            srcSet={`${pexels(p.photos[0], 400)} 400w, ${pexels(p.photos[0], 700)} 700w`}
            sizes="(max-width: 767px) 72vw, 300px"
            alt={p.name}
            fallback={<ProductArt art={p.art} />}
            className="product__photo"
          />
        </Link>
      </div>
      <div className="product__body">
        <div className="product__meta">
          <span>{p.brand}</span>
          <span className="rating"><Stars value={p.rating} size={13} /> {p.rating} <small>({p.reviews})</small></span>
        </div>
        <h3 className="product__name"><Link to={`/product/${p.id}`}>{p.name}</Link></h3>
        <div className="product__foot">
          <div className="price">
            <b>{formatPrice(p.price)}</b>
            {p.old && <s>{formatPrice(p.old)}</s>}
            <small>{p.variants[0].label}{p.variants.length > 1 ? ` · ще ${p.variants.length - 1} варіант${p.variants.length > 2 ? 'и' : ''}` : ''}</small>
          </div>
          <button className={`add-btn ${added ? 'is-added' : ''}`} onClick={onAdd} aria-label={`Додати «${p.name}» у кошик`}>
            <span className="add-btn__plus"><Icon name="plus" size={20} /></span>
            <span className="add-btn__ok" aria-hidden="true"><Paw size={18} /></span>
          </button>
        </div>
      </div>
    </article>
  );
}
