import { Link } from 'react-router-dom';

// Заголовок внутрішньої сторінки з «хлібними крихтами»
export default function PageHead({ crumbs = [], title, lead, children }) {
  return (
    <header className="page-head container">
      <nav className="crumbs" aria-label="Навігаційний ланцюжок">
        <Link to="/">Головна</Link>
        {crumbs.map(([label, to]) => (
          <span key={label}>
            <span aria-hidden="true">/</span>
            {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
          </span>
        ))}
      </nav>
      {(title || children) && (
        <div className="page-head__row">
          <div>
            {title && <h1 className="page-title">{title}</h1>}
            {lead && <p className="page-lead">{lead}</p>}
          </div>
          {children}
        </div>
      )}
    </header>
  );
}
