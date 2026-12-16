import { useState } from 'react';
import { Paw } from './Icon';

/*
  Фото з інтернету (Pexels) з плавною появою та запасним варіантом:
  якщо зображення не завантажилось — показуємо ілюстрацію або нейтральну заглушку.
*/
export default function Photo({ src, alt = '', fallback, className = '', eager = false, sizes, srcSet }) {
  const [state, setState] = useState(src ? 'loading' : 'error');
  if (state === 'error') return fallback || <span className={`photo-fallback ${className}`}><Paw size={28} /></span>;
  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      className={`photo ${className} ${state === 'ok' ? 'is-loaded' : ''}`}
      onLoad={() => setState('ok')}
      onError={() => setState('error')}
    />
  );
}
