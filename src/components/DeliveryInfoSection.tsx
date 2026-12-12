import { PICKUP_BRANCHES } from '../data/menuData';

interface DeliveryInfoSectionProps {
  onOpenAddressModal: () => void;
}

export function DeliveryInfoSection({ onOpenAddressModal }: DeliveryInfoSectionProps) {
  return (
    <section
      id="delivery-terms"
      className="mt-16 border-t border-[#E7E4DC] bg-white scroll-mt-44"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-medium text-[#C53224]">Доставка та самовиніс</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#141413] leading-tight text-balance">
              Гаряча кухня СІАНЬ прямо до вашого столу
            </h2>
            <p className="text-sm text-[#66635D] leading-relaxed max-w-[46ch]">
              Кожну порцію дім-самів готуємо на парі безпосередньо перед виїздом кур’єра, а соуси для воку та бульйон для супів пакуємо окремо, щоб зберегти ідеальну текстуру.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenAddressModal}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#2A2926] transition-colors cursor-pointer"
              >
                Вказати адресу або ресторан
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-2">
              <p className="font-display text-2xl font-bold text-[#141413] tabular-nums">
                40–55 хв
              </p>
              <h3 className="text-sm font-semibold text-[#141413]">Доставка по Києву</h3>
              <p className="text-sm text-[#66635D] leading-relaxed">
                Вартість доставки 90 ₴. Для замовлень від 900 ₴ доставляємо безкоштовно власними кур’єрами.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-2">
              <p className="font-display text-2xl font-bold text-[#C53224] tabular-nums">
                −10%
              </p>
              <h3 className="text-sm font-semibold text-[#141413]">Вигода на самовиніс</h3>
              <p className="text-sm text-[#66635D] leading-relaxed">
                Забирайте замовлення з наших ресторанів за 20–25 хвилин із автоматичною знижкою 10% у кошику.
              </p>
            </div>

            {PICKUP_BRANCHES.map((branch) => (
              <div
                key={branch.id}
                className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#E7E4DC] space-y-1.5"
              >
                <p className="text-xs font-medium text-[#66635D]">{branch.hours}</p>
                <h3 className="text-base font-semibold text-[#141413]">{branch.name}</h3>
                <p className="text-sm text-[#66635D]">{branch.address}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quiet minimal footer */}
      <footer className="border-t border-[#E7E4DC] bg-[#FAF9F6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#66635D]">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-base font-bold text-[#141413] tracking-[0.06em]">
              СІАНЬ
            </span>
            <span aria-hidden="true">·</span>
            <span>Китайська кухня · Київ</span>
          </div>
          <div className="flex items-center gap-4">
            <span>+38 (044) 232-88-19</span>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} СІАНЬ</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
