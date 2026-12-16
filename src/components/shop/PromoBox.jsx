import { useState } from 'react';
import { useShop } from '../../context/ShopContext';
import Icon from '../ui/Icon';

export default function PromoBox() {
  const { promo, applyPromo, removePromo } = useShop();
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState(null);
  if (promo) {
    return (
      <div className="promo-box promo-box--on">
        <Icon name="check" size={18} />
        <span><b>{promo.code}</b> — {promo.label}</span>
        <button type="button" className="link-under" onClick={removePromo}>Прибрати</button>
      </div>
    );
  }
  const apply = () => setMsg(applyPromo(code));
  return (
    <div className="promo-box">
      <div className="promo-box__row">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } }}
          placeholder="Промокод"
          aria-label="Промокод"
        />
        <button type="button" className="btn btn--ghost" onClick={apply}>Застосувати</button>
      </div>
      {msg && !msg.ok && <p className="form-err-inline" role="alert">{msg.message}</p>}
      <p className="hint">Спробуйте: HELLOPAW (−10%) або MELLOW15 (−15%)</p>
    </div>
  );
}
