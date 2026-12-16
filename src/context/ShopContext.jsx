import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getProduct, promoCodes, FREE_SHIPPING } from '../data/catalog';

/*
  Стан магазину (демо-логіка, все зберігається в localStorage браузера):
  кошик із фасуваннями, обране, промокоди, користувач, замовлення, відгуки.
  Реальних платежів і відправлень немає.
*/

const ShopContext = createContext(null);

const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* приватний режим — працюємо без збереження */
  }
};
const usePersisted = (key, fallback) => {
  const [v, setV] = useState(() => load(key, fallback));
  useEffect(() => { save(key, v); }, [key, v]);
  return [v, setV];
};

// Перехід зі старого формату кошика ({ id, qty }) на новий ({ key, id, v, qty })
const migrateCart = (c) => (Array.isArray(c) ? c.map((i) => (i.key ? i : { key: `${i.id}:0`, id: i.id, v: 0, qty: i.qty })) : []);

export function ShopProvider({ children }) {
  const [cart, setCart] = usePersisted('mp-cart', migrateCart(load('ph-cart', [])));
  const [favs, setFavs] = usePersisted('ph-favs', []);
  const [promo, setPromo] = usePersisted('mp-promo', null);
  const [user, setUser] = usePersisted('mp-user', null);
  const [accounts, setAccounts] = usePersisted('mp-accounts', {});
  const [orders, setOrders] = usePersisted('mp-orders', []);
  const [userReviews, setUserReviews] = usePersisted('mp-reviews', {});
  const [cartOpen, setCartOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [toast, setToast] = useState(null);
  const cartIconRef = useRef(null);
  const toastTimer = useRef();

  const notify = useCallback((text) => {
    clearTimeout(toastTimer.current);
    setToast({ text, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  // Анімація «політ товару в кошик»
  const flyToCart = useCallback((fromEl) => {
    const target = cartIconRef.current;
    if (!fromEl || !target) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = fromEl.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const dot = document.createElement('div');
    dot.className = 'fly-dot';
    dot.style.left = `${a.left + a.width / 2 - 14}px`;
    dot.style.top = `${a.top + a.height / 2 - 14}px`;
    document.body.appendChild(dot);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = dot.animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy - 90}px) scale(1.15)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.35)`, opacity: 0.6 },
      ],
      { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }
    );
    anim.onfinish = () => dot.remove();
  }, []);

  const addToCart = useCallback(
    (id, qty = 1, fromEl, v = 0) => {
      const key = `${id}:${v}`;
      setCart((c) => {
        const found = c.find((i) => i.key === key);
        return found ? c.map((i) => (i.key === key ? { ...i, qty: Math.min(99, i.qty + qty) } : i)) : [...c, { key, id, v, qty }];
      });
      flyToCart(fromEl);
      setTimeout(() => setBump((n) => n + 1), fromEl ? 650 : 0);
      const p = getProduct(id);
      if (p) notify(`«${p.name}» у кошику`);
    },
    [flyToCart, setCart, notify]
  );
  const setQty = useCallback((key, qty) => {
    setCart((c) => (qty <= 0 ? c.filter((i) => i.key !== key) : c.map((i) => (i.key === key ? { ...i, qty: Math.min(99, qty) } : i))));
  }, [setCart]);
  const removeFromCart = useCallback((key) => setCart((c) => c.filter((i) => i.key !== key)), [setCart]);
  const clearCart = useCallback(() => setCart([]), [setCart]);

  const toggleFav = useCallback((id) => {
    setFavs((f) => {
      const on = f.includes(id);
      notify(on ? 'Прибрано з обраного' : 'Додано в обране ♥');
      return on ? f.filter((x) => x !== id) : [...f, id];
    });
  }, [setFavs, notify]);

  const applyPromo = useCallback((raw) => {
    const code = raw.trim().toUpperCase();
    if (!code) return { ok: false, message: 'Введіть промокод' };
    const p = promoCodes[code];
    if (!p) return { ok: false, message: 'Такого промокоду немає. Спробуйте HELLOPAW' };
    setPromo({ code, ...p });
    return { ok: true, message: `Застосовано: ${p.label}` };
  }, [setPromo]);
  const removePromo = useCallback(() => setPromo(null), [setPromo]);

  // — Акаунт (демо): дані зберігаються лише в цьому браузері —
  const register = useCallback(({ name, email, password }) => {
    const key = email.trim().toLowerCase();
    if (accounts[key]) return { ok: false, message: 'Акаунт з такою поштою вже існує' };
    const profile = { name: name.trim(), email: key, phone: '', city: '', petName: '', petKind: 'dog' };
    setAccounts((a) => ({ ...a, [key]: { password, profile } }));
    setUser(profile);
    return { ok: true };
  }, [accounts, setAccounts, setUser]);
  const login = useCallback(({ email, password }) => {
    const key = email.trim().toLowerCase();
    const acc = accounts[key];
    if (!acc || acc.password !== password) return { ok: false, message: 'Невірна пошта або пароль' };
    setUser(acc.profile);
    return { ok: true };
  }, [accounts, setUser]);
  const logout = useCallback(() => setUser(null), [setUser]);
  const updateProfile = useCallback((patch) => {
    setUser((u) => {
      const next = { ...u, ...patch };
      setAccounts((a) => (a[u.email] ? { ...a, [u.email]: { ...a[u.email], profile: next } } : a));
      return next;
    });
    notify('Профіль збережено');
  }, [setUser, setAccounts, notify]);

  const addReview = useCallback((pid, review) => {
    setUserReviews((r) => ({ ...r, [pid]: [{ ...review, id: Date.now(), date: new Date().toLocaleDateString('uk-UA') }, ...(r[pid] || [])] }));
  }, [setUserReviews]);

  const value = useMemo(() => {
    const items = cart
      .map((i) => {
        const product = getProduct(i.id);
        if (!product) return null;
        const variant = product.variants[i.v] || product.variants[0];
        return { ...i, product, variant, price: variant.price };
      })
      .filter(Boolean);
    const count = items.reduce((s, i) => s + i.qty, 0);
    const total = items.reduce((s, i) => s + i.qty * i.price, 0);
    const discount = promo ? Math.round((total * promo.pct) / 100) : 0;
    return {
      items, count, total, discount, promo, favs, bump, cartOpen, user, orders, userReviews, toast,
      freeShipping: total - discount >= FREE_SHIPPING,
      setCartOpen, addToCart, setQty, removeFromCart, clearCart, toggleFav, cartIconRef,
      applyPromo, removePromo, register, login, logout, updateProfile, addReview, notify,
      placeOrder: (order) => {
        const id = `MP-${String(Math.floor(100000 + Math.random() * 900000))}`;
        const full = { ...order, id, date: new Date().toISOString(), status: 'Прийнято', email: user?.email || order.customer.email };
        setOrders((o) => [full, ...o]);
        setCart([]);
        setPromo(null);
        return full;
      },
    };
  }, [cart, favs, bump, cartOpen, promo, user, orders, userReviews, toast, addToCart, setQty, removeFromCart, clearCart, toggleFav,
    applyPromo, removePromo, register, login, logout, updateProfile, addReview, notify, setOrders, setCart, setPromo]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export const useShop = () => useContext(ShopContext);
