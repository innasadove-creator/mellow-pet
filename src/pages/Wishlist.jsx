import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import ProductCard from '../components/shop/ProductCard';
import Icon from '../components/ui/Icon';
import { useShop } from '../context/ShopContext';
import { products } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';

export default function Wishlist() {
  const { favs, addToCart } = useShop();
  const list = products.filter((p) => favs.includes(p.id));
  useGlobalReveal(list.length);
  return (
    <div className="page">
      <PageHead crumbs={[['Обране']]} title="Обране" lead={list.length ? `${list.length} товар(ів), які ви зберегли` : undefined}>
        {list.length > 0 && <button className="btn btn--dark" onClick={(e) => list.forEach((p, i) => addToCart(p.id, 1, i === 0 ? e.currentTarget : null))}>Усе в кошик</button>}
      </PageHead>
      <div className="container">
        {list.length === 0 ? (
          <div className="empty">
            <Icon name="heart" size={44} />
            <h2>Тут поки порожньо</h2>
            <p>Натискайте ♥ на картках товарів — і вони з’являться тут.</p>
            <Link to="/shop" className="btn btn--dark">До каталогу</Link>
          </div>
        ) : (
          <div className="grid grid--4">{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
        )}
      </div>
    </div>
  );
}
