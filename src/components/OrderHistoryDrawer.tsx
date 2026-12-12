import { useEffect } from 'react';
import { Clock, RotateCcw, X } from 'lucide-react';
import type { ConfirmedOrder } from '../types/menu';
import { formatPriceUAH } from '../utils/orderLogic';

interface OrderHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orders: ConfirmedOrder[];
  onReorder: (order: ConfirmedOrder) => void;
}

export function OrderHistoryDrawer({
  isOpen,
  onClose,
  orders,
  onReorder,
}: OrderHistoryDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="orders-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FAF9F6] border-l border-[#E7E4DC] shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 bg-white border-b border-[#E7E4DC] flex items-center justify-between gap-3">
          <h2 id="orders-drawer-title" className="font-display text-2xl font-bold text-[#141413]">
            Мої замовлення
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити історію замовлень"
            className="w-10 h-10 rounded-lg hover:bg-[#F2F0EA] inline-flex items-center justify-center text-[#141413] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-14 h-14 rounded-2xl bg-[#F2F0EA] text-[#141413] flex items-center justify-center mb-4">
                <Clock className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#141413]">
                Історія ще порожня
              </h3>
              <p className="mt-2 text-sm text-[#66635D] max-w-[30ch]">
                Після першого замовлення тут з’явиться чек та можливість повторити улюблені страви в один клік.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const formattedDate = new Date(order.createdAt).toLocaleString('uk-UA', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <article
                    key={order.id}
                    className="p-5 bg-white border border-[#E7E4DC] rounded-2xl space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#141413] tabular-nums">
                          Замовлення #{order.id}
                        </p>
                        <p className="text-xs text-[#66635D] mt-0.5">
                          {formattedDate} ·{' '}
                          {order.mode === 'delivery' ? 'Доставка' : 'Самовиніс'}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#3F6B48]">Прийнято</span>
                    </div>

                    <p className="text-xs text-[#66635D]">{order.addressLabel}</p>

                    <ul className="pt-2.5 border-t border-[#F0EDE6] space-y-1.5 text-xs text-[#141413]">
                      {order.items.map((item) => (
                        <li key={item.key} className="flex justify-between gap-2">
                          <span>
                            {item.name} × {item.quantity}
                          </span>
                          <span className="tabular-nums text-[#66635D]">
                            {formatPriceUAH((item.unitPrice + item.addonsTotal) * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3 border-t border-[#F0EDE6] flex items-center justify-between gap-3">
                      <span className="text-base font-bold text-[#141413] tabular-nums">
                        {formatPriceUAH(order.totals.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#F2F0EA] hover:bg-[#141413] hover:text-white text-xs font-semibold text-[#141413] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Повторити</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
