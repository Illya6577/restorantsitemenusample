import { useState } from 'react';
import { Flame, Leaf, Minus, Plus } from 'lucide-react';
import type { Dish } from '../types/menu';
import { formatPriceUAH } from '../utils/orderLogic';

interface DishCardProps {
  dish: Dish;
  quantityInCart: number;
  onQuickAdd: (dish: Dish) => void;
  onQuickDecrement: (dish: Dish) => void;
  onSelectDish: (dish: Dish) => void;
  variant?: 'photo' | 'editorial';
}

export function DishCard({
  dish,
  quantityInCart,
  onQuickAdd,
  onQuickDecrement,
  onSelectDish,
  variant = dish.image ? 'photo' : 'editorial',
}: DishCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (variant === 'photo' && dish.image) {
    return (
      <article className="group flex flex-col bg-white border border-[#E7E4DC] rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-16px_rgba(20,20,19,0.22)]">
        {/* Clickable photo & title button */}
        <button
          type="button"
          onClick={() => onSelectDish(dish)}
          aria-label={`Детальніше про ${dish.name}`}
          className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C53224]"
        >
          <div className="relative aspect-[4/3] w-full bg-[#121211] overflow-hidden">
            {!imgFailed ? (
              <img
                src={dish.image}
                alt={dish.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#141413] text-[#FAF9F6] p-6">
                <span className="font-display text-5xl text-[#C53224]">{dish.hanziGlyph}</span>
                <span className="mt-2 text-xs text-white/70">{dish.chineseName}</span>
              </div>
            )}
          </div>

          <div className="p-5 pb-3 flex-1 flex flex-col">
            <div className="flex items-center gap-2 text-xs text-[#66635D]">
              <span>{dish.categoryLabel}</span>
              {dish.tag && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#C53224] font-medium">{dish.tag}</span>
                </>
              )}
              {dish.isSpicy && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#C53224]">
                    <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Гостре</span>
                  </span>
                </>
              )}
            </div>

            <h3 className="mt-1.5 text-[17px] font-semibold text-[#141413] leading-snug group-hover:text-[#C53224] transition-colors">
              {dish.name}
            </h3>
            <p className="mt-1.5 text-sm text-[#66635D] leading-relaxed line-clamp-2">
              {dish.description}
            </p>
          </div>
        </button>

        {/* Price & quick-add footer */}
        <div className="px-5 pb-5 pt-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs text-[#66635D]">{dish.weight}</p>
            <p className="text-lg font-bold text-[#141413] tabular-nums leading-tight mt-0.5">
              {formatPriceUAH(dish.price)}
            </p>
          </div>

          {quantityInCart > 0 ? (
            <div className="inline-flex items-center bg-[#141413] text-white rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => onQuickDecrement(dish)}
                aria-label={`Зменшити кількість: ${dish.name}`}
                className="w-10 h-10 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="min-w-[24px] text-center text-sm font-semibold tabular-nums">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={() => onQuickAdd(dish)}
                aria-label={`Додати ще: ${dish.name}`}
                className="w-10 h-10 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onQuickAdd(dish)}
              aria-label={`Додати ${dish.name} в кошик`}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#F2F0EA] text-[#141413] hover:bg-[#C53224] hover:text-white transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224]"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </article>
    );
  }

  // Editorial Bistro Menu Card (refined Chinese seal medallion + clean typography, zero fake placeholders)
  return (
    <article className="group flex flex-col justify-between bg-white border border-[#E7E4DC] rounded-2xl p-5 transition-all duration-200 hover:border-[#141413]/35 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelectDish(dish)}
        aria-label={`Детальніше про ${dish.name}`}
        className="text-left flex items-start gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224]"
      >
        {/* Ink-stone calligraphy medallion */}
        <div
          aria-hidden="true"
          className="w-14 h-14 shrink-0 rounded-xl bg-[#181817] text-[#FAF9F6] flex flex-col items-center justify-center border border-[#2C2B29] relative"
        >
          <span className="font-display text-2xl leading-none text-[#FAF9F6] group-hover:text-[#E86454] transition-colors">
            {dish.hanziGlyph}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#66635D]">
            <span>{dish.chineseName}</span>
            {dish.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C53224] font-medium">{dish.tag}</span>
              </>
            )}
            {dish.isSpicy && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-[#C53224]">
                  <Flame className="w-3 h-3" aria-hidden="true" />
                  <span>Гостре</span>
                </span>
              </>
            )}
            {dish.isVegetarian && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 text-[#3F6B48]">
                  <Leaf className="w-3 h-3" aria-hidden="true" />
                  <span>Вег</span>
                </span>
              </>
            )}
          </div>

          <h3 className="mt-1 text-[16px] font-semibold text-[#141413] leading-snug group-hover:text-[#C53224] transition-colors">
            {dish.name}
          </h3>
          <p className="mt-1.5 text-sm text-[#66635D] leading-relaxed line-clamp-2">
            {dish.description}
          </p>
        </div>
      </button>

      <div className="mt-4 pt-3.5 border-t border-[#F0EDE6] flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="text-[16px] font-bold text-[#141413] tabular-nums">
            {formatPriceUAH(dish.price)}
          </span>
          <span className="text-xs text-[#66635D]">{dish.weight}</span>
        </div>

        {quantityInCart > 0 ? (
          <div className="inline-flex items-center bg-[#141413] text-white rounded-lg overflow-hidden">
            <button
              type="button"
              onClick={() => onQuickDecrement(dish)}
              aria-label={`Зменшити кількість: ${dish.name}`}
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[22px] text-center text-xs font-semibold tabular-nums">
              {quantityInCart}
            </span>
            <button
              type="button"
              onClick={() => onQuickAdd(dish)}
              aria-label={`Додати ще: ${dish.name}`}
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onQuickAdd(dish)}
            aria-label={`Додати ${dish.name} в кошик`}
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg bg-[#F2F0EA] text-[#141413] hover:bg-[#C53224] hover:text-white transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224]"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}
