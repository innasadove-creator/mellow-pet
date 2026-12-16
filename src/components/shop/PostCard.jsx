import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import Photo from '../ui/Photo';
import { BlogArt } from '../art/Scenes';

export default function PostCard({ p, i = 0, big = false }) {
  return (
    <Link to={`/blog/${p.id}`} className={`post ${big ? 'post--big' : ''}`} data-reveal style={{ '--d': `${i * 90}ms` }}>
      <span className="post__img">
        <Photo src={p.cover} alt="" fallback={<BlogArt kind={p.art} />} className="post__photo" />
      </span>
      <span className="post__meta"><span className="pill">{p.tag}</span> {p.date} · {p.read}</span>
      <h3>{p.title}</h3>
      <p>{p.excerpt}</p>
      <span className="link-arrow">Читати <Icon name="arrow" size={16} /></span>
    </Link>
  );
}
