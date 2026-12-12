import { useEffect, useState } from 'react';
import { Check, Flame, Leaf, Minus, Plus, X } from 'lucide-react';
import { SPICE_LABELS } from '../data/menuData';
import type { Dish, SpiceLevel } from '../types/menu';
import { formatPriceUAH } from '../utils/orderLogic';

interface DishDetailModalProps {
  dish: Dish | null;
  onClose: () => void;
  onAddToCart: (
    dish: Dish,
    quantity: number,
    spiceLevel?: SpiceLevel,
    addonIds?: string[]
  ) => void;
}

export function DishDetailModal({ dish, onClose, onAddToCart }: DishDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('mild');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);

  useEffect(() => {
    if (dish) {
      setQuantity(1);
      setSpiceLevel(dish.defaultSpice ?? 'mild');
      setSelectedAddons([]);
    }
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dish, onClose]);

  if (!dish) return null;

  const addonsSum = (dish.addons ?? [])
    .filter((a) => selectedAddons.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const totalUnit = dish.price + addonsSum;
  const totalPrice = totalUnit * quantity;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    onAddToCart(
      dish,
      quantity,
      dish.allowSpiceChoice ? spiceLevel : undefined,
      selectedAddons
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] bg-[#FAF9F6] rounded-2xl overflow-hidden flex flex-col shadow-2xl border border-[#E7E4DC]"
      >
        {/* Top media or calligraphic banner */}
        <div className="relative shrink-0 bg-[#141413]">
          {dish.image ? (
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={dish.image}
                alt={dish.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="px-6 py-7 flex items-center gap-5 bg-[#141413] text-[#FAF9F6]">
              <div className="w-16 h-16 rounded-xl bg-[#222120] border border-white/10 flex items-center justify-center shrink-0">
                <span className="font-display text-3xl text-[#E86454]">{dish.hanziGlyph}</span>
              </div>
              <div>
                <p className="text-xs text-white/60">
                  {dish.categoryLabel} · {dish.chineseName}
                </p>
                <p className="font-display text-2xl font-semibold text-white mt-0.5">
                  Авторська страва СІАНЬ
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити вікно страви"
            className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-black/65 text-white hover:bg-black inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable details */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#66635D]">
              <span>{dish.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{dish.weight}</span>
              {dish.isSpicy && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#C53224]">
                    <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Гостра страва</span>
                  </span>
                </>
              )}
              {dish.isVegetarian && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#3F6B48]">
                    <Leaf className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Вегетаріанська</span>
                  </span>
                </>
              )}
            </div>

            <h2
              id="dish-modal-title"
              className="mt-1.5 font-display text-3xl font-bold text-[#141413] leading-tight"
            >
              {dish.name}
            </h2>
            <p className="mt-2 text-sm text-[#66635D] leading-relaxed">{dish.description}</p>
          </div>

          {/* Ingredients */}
          <div className="pt-3 border-t border-[#E7E4DC]">
            <p className="text-xs font-semibold text-[#141413] mb-1.5">Склад</p>
            <p className="text-sm text-[#66635D] leading-relaxed">
              {dish.ingredients.join(' · ')}
            </p>
          </div>

          {/* Spice level selector */}
          {dish.allowSpiceChoice && (
            <div className="pt-3 border-t border-[#E7E4DC]">
              <p className="text-xs font-semibold text-[#141413] mb-2.5">Рівень гостроти</p>
              <div className="grid grid-cols-3 gap-2">
                {(['mild', 'medium', 'hot'] as SpiceLevel[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={spiceLevel === level}
                    onClick={() => setSpiceLevel(level)}
                    className={`min-h-[40px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      spiceLevel === level
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'bg-white text-[#141413] border-[#E7E4DC] hover:border-[#141413]/40'
                    }`}
                  >
                    {SPICE_LABELS[level]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Optional add-ons */}
          {dish.addons && dish.addons.length > 0 && (
            <div className="pt-3 border-t border-[#E7E4DC]">
              <p className="text-xs font-semibold text-[#141413] mb-2.5">
                Доповнити страву
              </p>
              <div className="space-y-2">
                {dish.addons.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => toggleAddon(addon.id)}
                      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        checked
                          ? 'bg-white border-[#141413]'
                          : 'bg-white/70 border-[#E7E4DC] hover:border-[#141413]/35'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'bg-[#C53224] border-[#C53224] text-white'
                              : 'border-[#CFCBC2] bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        </span>
                        <span className="text-sm font-medium text-[#141413]">{addon.name}</span>
                      </span>
                      <span className="text-sm font-semibold text-[#66635D] tabular-nums">
                        +{formatPriceUAH(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Sticky modal purchase bar */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#E7E4DC] flex items-center justify-between gap-4 shrink-0">
          <div className="inline-flex items-center border border-[#E7E4DC] rounded-lg bg-[#FAF9F6]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              aria-label="Зменшити кількість порцій"
              className="w-11 h-11 inline-flex items-center justify-center text-[#141413] hover:bg-[#EFECE4] rounded-l-lg cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="min-w-[32px] text-center text-sm font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              aria-label="Збільшити кількість порцій"
              className="w-11 h-11 inline-flex items-center justify-center text-[#141413] hover:bg-[#EFECE4] rounded-r-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C53224] hover:bg-[#A6271B] text-white text-sm font-semibold transition-colors tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224]"
          >
            Додати в кошик · {formatPriceUAH(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
