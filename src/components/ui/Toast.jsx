import { useShop } from '../../context/ShopContext';
import { Paw } from './Icon';

export default function Toast() {
  const { toast } = useShop();
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {toast && (
        <div key={toast.id} className="toast"><Paw size={16} /> {toast.text}</div>
      )}
    </div>
  );
}
