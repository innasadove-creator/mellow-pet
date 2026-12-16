import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageHead from '../components/ui/PageHead';
import PostCard from '../components/shop/PostCard';
import ProductCard from '../components/shop/ProductCard';
import Photo from '../components/ui/Photo';
import { BlogArt } from '../components/art/Scenes';
import Icon from '../components/ui/Icon';
import { posts, products } from '../data/catalog';
import { useGlobalReveal } from '../hooks/motion';
import { useShop } from '../context/ShopContext';
import NotFound from './NotFound';

export function BlogList() {
  const tags = ['Усі', ...new Set(posts.map((p) => p.tag))];
  const [tag, setTag] = useState('Усі');
  const list = posts.filter((p) => tag === 'Усі' || p.tag === tag);
  useGlobalReveal(tag);
  return (
    <div className="page">
      <PageHead crumbs={[['Блог']]} title="Pet Journal" lead="Поради ветеринарів, грумерів і власників — щоб турбота була простою." />
      <div className="container">
        <div className="chip-row blog-tags" role="tablist" aria-label="Теми">
          {tags.map((t) => <button key={t} role="tab" aria-selected={tag === t} className={`chip ${tag === t ? 'is-on' : ''}`} onClick={() => setTag(t)}>{t}</button>)}
        </div>
        <div className="posts posts--blog">
          {list.map((p, i) => <PostCard key={p.id} p={p} i={i} big={i === 0 && tag === 'Усі'} />)}
        </div>
      </div>
    </div>
  );
}

const renderBlock = ([type, content], i) => {
  if (type === 'h2') return <h2 key={i}>{content}</h2>;
  if (type === 'ul') return <ul key={i}>{content.map((x) => <li key={x}>{x}</li>)}</ul>;
  if (type === 'quote') return <blockquote key={i}>{content}</blockquote>;
  return <p key={i}>{content}</p>;
};

export function Article() {
  const { id } = useParams();
  const post = posts.find((p) => p.id === id);
  const { notify } = useShop();
  useGlobalReveal(id);
  useEffect(() => {
    if (post) document.title = `${post.title} — Mellow Pet`;
    return () => { document.title = 'Mellow Pet — усе для вашого улюбленця'; };
  }, [post]);
  if (!post) return <NotFound />;
  const more = posts.filter((p) => p.id !== id).slice(0, 3);
  const picks = products.filter((p) => p.cat === post.cat).slice(0, 4);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: post.title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        notify('Посилання скопійовано');
      }
    } catch {
      /* користувач скасував */
    }
  };

  return (
    <article className="page article">
      <PageHead crumbs={[['Блог', '/blog'], [post.title]]} title="" />
      <header className="container article__head">
        <span className="post__meta"><span className="pill">{post.tag}</span> {post.date} · {post.read} читання</span>
        <h1 className="page-title">{post.title}</h1>
        <p className="page-lead">{post.excerpt}</p>
      </header>
      <div className="container">
        <div className="article__cover"><Photo src={post.cover.replace('w=900', 'w=1600')} alt="" eager fallback={<BlogArt kind={post.art} />} /></div>
        <div className="article__layout">
          <div className="prose prose--article">{post.body.map(renderBlock)}</div>
          <aside className="article__aside">
            <div className="card">
              <p className="eyebrow">Автор</p>
              <b>Редакція Mellow Pet</b>
              <p className="muted">Матеріал перевірила ветеринарна консультантка Марта Гнатюк.</p>
              <button className="btn btn--ghost btn--block" onClick={share}><Icon name="share" size={18} /> Поділитися</button>
            </div>
          </aside>
        </div>
      </div>

      {picks.length > 0 && (
        <section className="section container">
          <div className="section-head"><div><p className="eyebrow">Товари до статті</p><h2 className="h2">Що допоможе</h2></div><Link to={`/shop?cat=${post.cat}`} className="link-under">Більше в каталозі</Link></div>
          <div className="grid grid--4">{picks.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
        </section>
      )}
      <section className="section container">
        <div className="section-head"><div><p className="eyebrow">Читайте також</p><h2 className="h2">Інші статті</h2></div><Link to="/blog" className="link-under">Усі статті</Link></div>
        <div className="posts">{more.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
      </section>
    </article>
  );
}
