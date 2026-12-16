import { Link } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import { Categories, PetPicker } from '../components/home/Sections';
import { megaMenu } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';

export default function CategoriesPage() {
  useGlobalReveal('cats');
  return (
    <div className="page">
      <PageHead crumbs={[['Категорії']]} title="Категорії" lead="Оберіть розділ або підкатегорію — покажемо все, що потрібно." />
      <div className="container sub-cats">
        {megaMenu.map((g) => (
          <div key={g.title} className="card sub-cats__col">
            <h2><Link to={g.to}>{g.title}</Link></h2>
            <ul>{g.items.map(([l, s]) => <li key={s}><Link to={`/shop?sub=${s}`}>{l}</Link></li>)}</ul>
          </div>
        ))}
      </div>
      <Categories />
      <PetPicker />
    </div>
  );
}
