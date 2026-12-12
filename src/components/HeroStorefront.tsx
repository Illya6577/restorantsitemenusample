import { useState } from 'react';
import { ChevronRight, MapPin, Store } from 'lucide-react';
import { HERO_IMAGE } from '../data/menuData';
import type { DeliveryAddress, FulfillmentMode, PickupBranch } from '../types/menu';
import { formatDeliveryAddress } from '../utils/orderLogic';

interface HeroStorefrontProps {
  mode: FulfillmentMode;
  onModeChange: (mode: FulfillmentMode) => void;
  deliveryAddress: DeliveryAddress;
  selectedBranch: PickupBranch;
  onOpenAddressModal: () => void;
}

export function HeroStorefront({
  mode,
  onModeChange,
  deliveryAddress,
  selectedBranch,
  onOpenAddressModal,
}: HeroStorefrontProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const formattedAddress = formatDeliveryAddress(deliveryAddress);

  return (
    <section
      id="top"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 lg:pt-8 lg:pb-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left column: Editorial headline + immediate Delivery/Pickup ordering bar */}
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E7E4DC] rounded-2xl p-6 sm:p-8">
          <div>
            <p className="text-xs font-medium tracking-[0.04em] text-[#66635D] mb-3">
              Київ · Сучасна китайська гастрономія · Щодня 11:00–22:30
            </p>
            <h1 className="font-display text-[clamp(2.25rem,3.6vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.015em] text-[#141413] text-balance">
              Дім-сами ручної ліпки, качка по-пекінськи та живий вок
            </h1>
            <p className="mt-3.5 text-[15px] leading-relaxed text-[#66635D] max-w-[52ch]">
              Готуємо на відкритому вогні з моменту підтвердження замовлення і привозимо гарячим у термобоксах по Києву за 45 хвилин.
            </p>
          </div>

          {/* Interactive Fulfillment Switcher + Address Selector (inspired by shtehen utility, refined architecture) */}
          <div className="mt-7 pt-6 border-t border-[#E7E4DC] space-y-4">
            <div
              role="tablist"
              aria-label="Спосіб отримання замовлення"
              className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F0EA] rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'delivery'}
                onClick={() => onModeChange('delivery')}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224] ${
                  mode === 'delivery'
                    ? 'bg-[#C53224] text-white shadow-xs'
                    : 'text-[#66635D] hover:text-[#141413]'
                }`}
              >
                Доставка
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'pickup'}
                onClick={() => onModeChange('pickup')}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224] ${
                  mode === 'pickup'
                    ? 'bg-[#141413] text-white shadow-xs'
                    : 'text-[#66635D] hover:text-[#141413]'
                }`}
              >
                Самовиніс −10%
              </button>
            </div>

            <div>
              <p className="text-xs font-medium text-[#66635D] mb-1.5">
                {mode === 'delivery' ? 'Адреса доставки' : 'Ресторан для самовиносу'}
              </p>
              <button
                type="button"
                onClick={onOpenAddressModal}
                className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] hover:border-[#141413]/40 transition-colors flex items-center justify-between gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224]"
              >
                <span className="flex items-center gap-3 min-w-0">
                  {mode === 'delivery' ? (
                    <MapPin className="w-4 h-4 text-[#C53224] shrink-0" aria-hidden="true" />
                  ) : (
                    <Store className="w-4 h-4 text-[#141413] shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-sm font-medium text-[#141413] truncate">
                    {mode === 'delivery'
                      ? formattedAddress || 'Вкажіть адресу доставки у Києві'
                      : `${selectedBranch.name} — ${selectedBranch.address}`}
                  </span>
                </span>
                <ChevronRight className="w-4 h-4 text-[#66635D] shrink-0" aria-hidden="true" />
              </button>
            </div>

            {/* Quiet unboxed key facts line */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#66635D]">
              {mode === 'delivery' ? (
                <>
                  <span>Час доставки 40–55 хв</span>
                  <span aria-hidden="true">·</span>
                  <span>Безкоштовно від 900 ₴</span>
                  <span aria-hidden="true">·</span>
                  <span>Промокод XIAN10 на −10%</span>
                </>
              ) : (
                <>
                  <span>Готовність за {selectedBranch.prepMinutes}</span>
                  <span aria-hidden="true">·</span>
                  <span>Автоматична знижка 10% у кошику</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Full-height studio photography anchor */}
        <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#141413] min-h-[280px] sm:min-h-[340px] lg:min-h-0">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Сет страв ресторану СІАНЬ: парові сяолунбао, качка по-пекінськи, локшина дань-дань та китайський чай"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-[#141413] text-[#FAF9F6]">
              <span className="font-display text-6xl text-[#C53224]">西安</span>
              <p className="mt-3 text-sm text-[#FAF9F6]/75">
                Китайська кухня на живому вогні
              </p>
            </div>
          )}

          {/* Measured dark scrim for readable caption */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-6 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-white/80">
                Дім-сами · Качка по-пекінськи · Дань-Дань
              </p>
              <p className="font-display text-2xl sm:text-[26px] font-semibold text-white leading-tight mt-0.5 text-balance">
                Сет «Вечірній Сіань»
              </p>
            </div>
            <a
              href="#signature-dishes"
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg bg-white text-[#141413] text-xs font-semibold hover:bg-[#FAF9F6] transition-colors whitespace-nowrap shrink-0"
            >
              До хітів шефа
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
