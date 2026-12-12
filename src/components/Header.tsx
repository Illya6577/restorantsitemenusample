import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { MenuSection } from '../types/menu';
import { formatPriceUAH } from '../utils/orderLogic';

interface HeaderProps {
  activeMenuSection: MenuSection;
  onSelectMenuSection: (section: MenuSection) => void;
  onOpenCart: () => void;
  onOpenOrderHistory: () => void;
  cartCount: number;
  cartTotal: number;
  ordersCount: number;
}

export function Header({
  activeMenuSection,
  onSelectMenuSection,
  onOpenCart,
  onOpenOrderHistory,
  cartCount,
  cartTotal,
  ordersCount,
}: HeaderProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSectionLink = (section: MenuSection) => {
    onSelectMenuSection(section);
    setMobileNavOpen(false);
    const el = document.getElementById('menu-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E7E4DC]">
      <div className="max-w-[1280px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224]"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-7 h-7 bg-[#C53224] text-[#FAF9F6] font-display text-sm font-bold tracking-normal rounded-[4px]"
          >
            安
          </span>
          <span className="font-display text-2xl font-bold tracking-[0.06em] leading-none">
            СІАНЬ
          </span>
        </a>

        {/* Zone 2: 4 clean single-line navigation links */}
        <nav
          aria-label="Основна навігація"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#66635D]"
        >
          <button
            type="button"
            onClick={() => handleSectionLink('kitchen')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224] cursor-pointer ${
              activeMenuSection === 'kitchen'
                ? 'text-[#141413] border-[#C53224]'
                : 'border-transparent hover:text-[#141413]'
            }`}
          >
            Кухня
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('bar')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors duration-150 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224] cursor-pointer ${
              activeMenuSection === 'bar'
                ? 'text-[#141413] border-[#C53224]'
                : 'border-transparent hover:text-[#141413]'
            }`}
          >
            Чай і бар
          </button>
          <a
            href="#delivery-terms"
            className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-[#141413] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224]"
          >
            Доставка
          </a>
          <button
            type="button"
            onClick={onOpenOrderHistory}
            className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-[#141413] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224] cursor-pointer"
          >
            {ordersCount > 0 ? `Мої замовлення (${ordersCount})` : 'Мої замовлення'}
          </button>
        </nav>

        {/* Zone 3: 1 primary action (Cart) + mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={
              cartCount > 0
                ? `Відкрити кошик: ${cartCount} позицій на суму ${formatPriceUAH(cartTotal)}`
                : 'Відкрити кошик'
            }
            className={`inline-flex items-center justify-center gap-2.5 min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224] ${
              cartCount > 0
                ? 'bg-[#C53224] text-white hover:bg-[#A6271B]'
                : 'bg-[#141413] text-white hover:bg-[#2A2926]'
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Кошик</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-semibold pl-1.5 border-l border-white/25">
                {cartCount} · {formatPriceUAH(cartTotal)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            aria-label={mobileNavOpen ? 'Закрити меню навігації' : 'Відкрити меню навігації'}
            aria-expanded={mobileNavOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E7E4DC] bg-white text-[#141413] hover:bg-[#F2F0EA] transition-colors cursor-pointer"
          >
            {mobileNavOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation */}
      {mobileNavOpen && (
        <nav
          aria-label="Мобільна навігація"
          className="md:hidden bg-[#FAF9F6] border-b border-[#E7E4DC] px-4 py-3 flex flex-col gap-1 shadow-md"
        >
          <button
            type="button"
            onClick={() => handleSectionLink('kitchen')}
            className="w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#141413] hover:bg-[#F2F0EA] cursor-pointer"
          >
            Кухня
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('bar')}
            className="w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#141413] hover:bg-[#F2F0EA] cursor-pointer"
          >
            Чай і бар
          </button>
          <a
            href="#delivery-terms"
            onClick={() => setMobileNavOpen(false)}
            className="w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#141413] hover:bg-[#F2F0EA]"
          >
            Доставка та оплата
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onOpenOrderHistory();
            }}
            className="w-full text-left px-3 py-2.5 min-h-[44px] rounded-lg text-sm font-medium text-[#141413] hover:bg-[#F2F0EA] cursor-pointer"
          >
            {ordersCount > 0 ? `Мої замовлення (${ordersCount})` : 'Мої замовлення'}
          </button>
        </nav>
      )}
    </header>
  );
}
