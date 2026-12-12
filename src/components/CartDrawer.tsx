import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { SPICE_LABELS } from '../data/menuData';
import type {
  CartItem,
  CheckoutFormData,
  CheckoutValidationErrors,
  ConfirmedOrder,
  DeliveryAddress,
  FulfillmentMode,
  OrderTotals,
  PaymentMethod,
  PickupBranch,
  UtensilType,
} from '../types/menu';
import {
  formatDeliveryAddress,
  formatPriceUAH,
  validateCheckoutForm,
} from '../utils/orderLogic';

type DrawerStep = 'cart' | 'checkout' | 'confirmed';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  totals: OrderTotals;
  mode: FulfillmentMode;
  onModeChange: (mode: FulfillmentMode) => void;
  deliveryAddress: DeliveryAddress;
  onSaveAddress: (address: DeliveryAddress) => void;
  selectedBranch: PickupBranch;
  promoCodeInput: string;
  onApplyPromoCode: (code: string) => void;
  onUpdateQuantity: (itemKey: string, delta: number) => void;
  onRemoveItem: (itemKey: string) => void;
  onClearCart: () => void;
  onCompleteOrder: (form: CheckoutFormData) => ConfirmedOrder;
  onOpenAddressModal: () => void;
}

const INITIAL_FORM: CheckoutFormData = {
  customerName: '',
  phone: '',
  paymentMethod: 'card_online',
  utensilType: 'chopsticks',
  utensilsCount: 2,
  comment: '',
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  card_online: 'Карткою онлайн (Apple / Google Pay)',
  card_courier: 'Терміналом при отриманні',
  cash: 'Готівкою',
};

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  totals,
  mode,
  onModeChange,
  deliveryAddress,
  onSaveAddress,
  selectedBranch,
  promoCodeInput,
  onApplyPromoCode,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCompleteOrder,
  onOpenAddressModal,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoDraft, setPromoDraft] = useState(promoCodeInput);
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutValidationErrors>({});
  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    setPromoDraft(promoCodeInput);
  }, [promoCodeInput]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && cart.length > 0) {
      setStep('cart');
      setConfirmedOrder(null);
    }
  }, [isOpen, cart.length, step]);

  if (!isOpen) return null;

  const formattedAddress = formatDeliveryAddress(deliveryAddress);
  const freeDeliveryProgress =
    mode === 'delivery'
      ? Math.min(
          100,
          Math.round(
            ((totals.freeDeliveryThreshold - totals.freeDeliveryRemaining) /
              totals.freeDeliveryThreshold) *
              100
          )
        )
      : 100;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyPromoCode(promoDraft.trim());
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form, mode, deliveryAddress);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const order = onCompleteOrder(form);
    setConfirmedOrder(order);
    setStep('confirmed');
    setForm(INITIAL_FORM);
  };

  const handleCloseDrawer = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={handleCloseDrawer}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-[#FAF9F6] border-l border-[#E7E4DC] shadow-2xl flex flex-col"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E7E4DC] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Повернутися до кошика"
                className="w-9 h-9 rounded-lg hover:bg-[#F2F0EA] inline-flex items-center justify-center text-[#141413] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <h2 id="cart-drawer-title" className="font-display text-2xl font-bold text-[#141413]">
              {step === 'cart' && 'Кошик'}
              {step === 'checkout' && 'Оформлення'}
              {step === 'confirmed' && 'Замовлення прийнято'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {step === 'cart' && cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-[#66635D] hover:text-[#C53224] px-2 py-1 cursor-pointer"
              >
                Очистити
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseDrawer}
              aria-label="Закрити кошик"
              className="w-10 h-10 rounded-lg hover:bg-[#F2F0EA] inline-flex items-center justify-center text-[#141413] cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* STEP 1: CART */}
        {step === 'cart' && (
          <>
            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#F2F0EA] text-[#141413] flex items-center justify-center mb-4">
                  <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#141413]">
                  Ваш кошик порожній
                </h3>
                <p className="mt-2 text-sm text-[#66635D] max-w-[28ch]">
                  Додайте дім-сами, качку по-пекінськи або гарячу локшину з воку.
                </p>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#2A2926] transition-colors cursor-pointer"
                >
                  Перейти до меню
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  {/* Delivery / Pickup toggle inside cart */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F0EA] rounded-xl">
                    <button
                      type="button"
                      onClick={() => onModeChange('delivery')}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        mode === 'delivery'
                          ? 'bg-[#C53224] text-white'
                          : 'text-[#66635D] hover:text-[#141413]'
                      }`}
                    >
                      Доставка
                    </button>
                    <button
                      type="button"
                      onClick={() => onModeChange('pickup')}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        mode === 'pickup'
                          ? 'bg-[#141413] text-white'
                          : 'text-[#66635D] hover:text-[#141413]'
                      }`}
                    >
                      Самовиніс −10%
                    </button>
                  </div>

                  {/* Free delivery progress */}
                  {mode === 'delivery' && (
                    <div className="p-3.5 rounded-xl bg-white border border-[#E7E4DC]">
                      <div className="flex items-center justify-between text-xs mb-2">
                        {totals.freeDeliveryRemaining > 0 ? (
                          <span className="text-[#141413]">
                            До безкоштовної доставки ще{' '}
                            <strong className="tabular-nums">
                              {formatPriceUAH(totals.freeDeliveryRemaining)}
                            </strong>
                          </span>
                        ) : (
                          <span className="font-semibold text-[#3F6B48]">
                            Безкоштовна доставка активована
                          </span>
                        )}
                        <span className="text-[#66635D] tabular-nums">
                          {freeDeliveryProgress}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-[#EFECE4] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C53224] transition-all duration-200"
                          style={{ width: `${freeDeliveryProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Cart items list */}
                  <ul className="divide-y divide-[#E7E4DC] bg-white border border-[#E7E4DC] rounded-2xl overflow-hidden">
                    {cart.map((item) => {
                      const lineTotal = (item.unitPrice + item.addonsTotal) * item.quantity;
                      return (
                        <li key={item.key} className="p-4 flex gap-3.5">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-16 h-16 rounded-xl object-cover bg-[#141413] shrink-0"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="w-16 h-16 rounded-xl bg-[#181817] text-[#FAF9F6] flex items-center justify-center shrink-0"
                            >
                              <span className="font-display text-2xl">{item.hanziGlyph}</span>
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#141413] leading-snug">
                                {item.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveItem(item.key)}
                                aria-label={`Видалити ${item.name} з кошика`}
                                className="w-7 h-7 inline-flex items-center justify-center text-[#66635D] hover:text-[#C53224] shrink-0 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>

                            <p className="text-xs text-[#66635D] mt-0.5">{item.weight}</p>

                            {(item.spiceLevel || item.addonNames.length > 0) && (
                              <p className="text-xs text-[#66635D] mt-1 leading-snug">
                                {[
                                  item.spiceLevel ? SPICE_LABELS[item.spiceLevel] : null,
                                  ...item.addonNames.map((n) => `+ ${n}`),
                                ]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="inline-flex items-center border border-[#E7E4DC] rounded-lg bg-[#FAF9F6]">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.key, -1)}
                                  aria-label={`Зменшити кількість ${item.name}`}
                                  className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#EFECE4] rounded-l-lg cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.key, 1)}
                                  aria-label={`Збільшити кількість ${item.name}`}
                                  className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#EFECE4] rounded-r-lg cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>

                              <span className="text-sm font-bold text-[#141413] tabular-nums">
                                {formatPriceUAH(lineTotal)}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Utensils selector */}
                  <div className="p-4 bg-white border border-[#E7E4DC] rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#141413]">Прибори</span>
                      <div className="inline-flex items-center border border-[#E7E4DC] rounded-lg bg-[#FAF9F6]">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              utensilsCount: Math.max(0, f.utensilsCount - 1),
                            }))
                          }
                          aria-label="Зменшити кількість приборів"
                          className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#EFECE4] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold tabular-nums">
                          {form.utensilsCount}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              utensilsCount: Math.min(12, f.utensilsCount + 1),
                            }))
                          }
                          aria-label="Збільшити кількість приборів"
                          className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#EFECE4] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {form.utensilsCount > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'chopsticks', label: 'Бамбукові палички' },
                            { id: 'fork', label: 'Звичайна виделка' },
                          ] as { id: UtensilType; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={form.utensilType === opt.id}
                            onClick={() => setForm((f) => ({ ...f, utensilType: opt.id }))}
                            className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                              form.utensilType === opt.id
                                ? 'bg-[#141413] text-white border-[#141413]'
                                : 'bg-[#FAF9F6] text-[#141413] border-[#E7E4DC]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Promo Code */}
                  <form
                    onSubmit={handleApplyPromo}
                    className="p-4 bg-white border border-[#E7E4DC] rounded-2xl space-y-2.5"
                  >
                    <label
                      htmlFor="promo-code-input"
                      className="text-xs font-semibold text-[#141413] flex items-center gap-1.5"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#C53224]" aria-hidden="true" />
                      <span>Промокод (XIAN10 або WOK150)</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoDraft}
                        onChange={(e) => setPromoDraft(e.target.value)}
                        placeholder="Введіть промокод"
                        className="flex-1 min-h-[40px] px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#E7E4DC] text-sm text-[#141413] uppercase focus:outline-none focus:border-[#141413]"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] px-4 py-2 rounded-lg bg-[#141413] text-white text-xs font-semibold hover:bg-[#2A2926] whitespace-nowrap cursor-pointer"
                      >
                        Застосувати
                      </button>
                    </div>
                    {totals.appliedPromoLabel && (
                      <p className="text-xs font-medium text-[#3F6B48]">
                        Застосовано: {totals.appliedPromoLabel}
                      </p>
                    )}
                    {totals.promoError && (
                      <p className="text-xs font-medium text-[#C53224]">{totals.promoError}</p>
                    )}
                  </form>
                </div>

                {/* Sticky Totals Footer */}
                <div className="p-6 bg-white border-t border-[#E7E4DC] space-y-3 shrink-0">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-[#66635D]">
                      <span>Страви ({totals.itemCount})</span>
                      <span className="tabular-nums text-[#141413] font-medium">
                        {formatPriceUAH(totals.subtotal)}
                      </span>
                    </div>

                    {totals.pickupDiscount > 0 && (
                      <div className="flex justify-between text-[#3F6B48]">
                        <span>Знижка за самовиніс (−10%)</span>
                        <span className="tabular-nums font-semibold">
                          −{formatPriceUAH(totals.pickupDiscount)}
                        </span>
                      </div>
                    )}

                    {totals.promoDiscount > 0 && (
                      <div className="flex justify-between text-[#3F6B48]">
                        <span>{totals.appliedPromoLabel}</span>
                        <span className="tabular-nums font-semibold">
                          −{formatPriceUAH(totals.promoDiscount)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#66635D]">
                      <span>{mode === 'delivery' ? 'Доставка' : 'Самовиніс'}</span>
                      <span className="tabular-nums text-[#141413] font-medium">
                        {totals.deliveryFee > 0
                          ? formatPriceUAH(totals.deliveryFee)
                          : 'Безкоштовно'}
                      </span>
                    </div>

                    <div className="pt-2.5 mt-2 border-t border-[#E7E4DC] flex justify-between items-baseline">
                      <span className="text-base font-bold text-[#141413]">До сплати</span>
                      <span className="text-xl font-bold text-[#141413] tabular-nums">
                        {formatPriceUAH(totals.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C53224] hover:bg-[#A6271B] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Перейти до оформлення
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {/* STEP 2: CHECKOUT FORM */}
        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} noValidate className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Fulfillment summary / editable address */}
              <div className="p-4 bg-white border border-[#E7E4DC] rounded-2xl space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#66635D]">
                    {mode === 'delivery' ? 'Доставка кур’єром' : 'Самовиніс із ресторану'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenAddressModal}
                    className="text-xs font-semibold text-[#C53224] hover:underline cursor-pointer"
                  >
                    Змінити
                  </button>
                </div>

                {mode === 'delivery' ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#141413]">
                      <MapPin className="w-4 h-4 text-[#C53224] shrink-0" aria-hidden="true" />
                      <span>
                        {formattedAddress || 'Адресу ще не вказано'}
                      </span>
                    </div>
                    {!formattedAddress && (
                      <div>
                        <label
                          htmlFor="checkout-street"
                          className="block text-xs font-semibold text-[#141413] mb-1"
                        >
                          Вулиця та будинок *
                        </label>
                        <input
                          id="checkout-street"
                          type="text"
                          value={deliveryAddress.street}
                          onChange={(e) => {
                            onSaveAddress({ ...deliveryAddress, street: e.target.value });
                            if (errors.address) {
                              setErrors((prev) => ({ ...prev, address: undefined }));
                            }
                          }}
                          placeholder="Наприклад, вул. Хрещатик, 22"
                          className={`w-full min-h-[42px] px-3 py-2 rounded-lg bg-[#FAF9F6] border text-sm text-[#141413] focus:outline-none ${
                            errors.address
                              ? 'border-[#C53224]'
                              : 'border-[#E7E4DC] focus:border-[#141413]'
                          }`}
                        />
                      </div>
                    )}
                    {errors.address && (
                      <p className="text-xs font-medium text-[#C53224]">{errors.address}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2.5 text-sm text-[#141413]">
                    <Store className="w-4 h-4 text-[#C53224] mt-0.5 shrink-0" aria-hidden="true" />
                    <div>
                      <p className="font-semibold">{selectedBranch.name}</p>
                      <p className="text-[#66635D] text-xs">{selectedBranch.address}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Contact details */}
              <div className="p-4 bg-white border border-[#E7E4DC] rounded-2xl space-y-4">
                <p className="text-sm font-semibold text-[#141413]">Контактні дані</p>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Ваше ім’я *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    value={form.customerName}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, customerName: e.target.value }));
                      if (errors.customerName) {
                        setErrors((prev) => ({ ...prev, customerName: undefined }));
                      }
                    }}
                    placeholder="Олександр"
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF9F6] border text-sm text-[#141413] focus:outline-none ${
                      errors.customerName
                        ? 'border-[#C53224]'
                        : 'border-[#E7E4DC] focus:border-[#141413]'
                    }`}
                  />
                  {errors.customerName && (
                    <p className="mt-1.5 text-xs font-medium text-[#C53224]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Телефон *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, phone: e.target.value }));
                      if (errors.phone) {
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }
                    }}
                    placeholder="+380 67 123 45 67"
                    className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF9F6] border text-sm text-[#141413] focus:outline-none ${
                      errors.phone
                        ? 'border-[#C53224]'
                        : 'border-[#E7E4DC] focus:border-[#141413]'
                    }`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-[#C53224]">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-comment"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Коментар до замовлення
                  </label>
                  <textarea
                    id="checkout-comment"
                    rows={2}
                    value={form.comment}
                    onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                    placeholder="Без кінзи, не дзвонити у двері тощо"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E7E4DC] text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="p-4 bg-white border border-[#E7E4DC] rounded-2xl space-y-2.5">
                <p className="text-sm font-semibold text-[#141413]">Спосіб оплати</p>
                {(['card_online', 'card_courier', 'cash'] as PaymentMethod[]).map((method) => (
                  <label
                    key={method}
                    className={`flex items-center gap-3 min-h-[44px] px-3.5 py-2.5 rounded-xl border cursor-pointer transition-colors ${
                      form.paymentMethod === method
                        ? 'bg-[#FAF9F6] border-[#141413]'
                        : 'bg-white border-[#E7E4DC]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={() => setForm((f) => ({ ...f, paymentMethod: method }))}
                      className="accent-[#C53224]"
                    />
                    <span className="text-sm font-medium text-[#141413]">
                      {PAYMENT_LABELS[method]}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="p-6 bg-white border-t border-[#E7E4DC] shrink-0">
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C53224] hover:bg-[#A6271B] text-white text-sm font-semibold tabular-nums transition-colors cursor-pointer"
              >
                Підтвердити замовлення · {formatPriceUAH(totals.total)}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMED RECEIPT */}
        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="p-6 bg-white border border-[#E7E4DC] rounded-2xl text-center">
                <div className="w-12 h-12 rounded-full bg-[#3F6B48]/12 text-[#3F6B48] inline-flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold text-[#3F6B48]">
                  Замовлення #{confirmedOrder.id} підтверджено
                </p>
                <h3 className="mt-1 font-display text-3xl font-bold text-[#141413]">
                  Вже готуємо на воці
                </h3>
                <p className="mt-2 text-sm text-[#66635D]">
                  Орієнтовний час{' '}
                  {confirmedOrder.mode === 'delivery' ? 'доставки' : 'видачі'}:{' '}
                  <strong className="text-[#141413]">{confirmedOrder.estimatedTime}</strong>
                </p>
              </div>

              <div className="p-5 bg-white border border-[#E7E4DC] rounded-2xl space-y-3 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#66635D]">Отримувач</span>
                  <span className="font-medium text-[#141413] text-right">
                    {confirmedOrder.customerName} · {confirmedOrder.phone}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#66635D]">
                    {confirmedOrder.mode === 'delivery' ? 'Адреса' : 'Ресторан'}
                  </span>
                  <span className="font-medium text-[#141413] text-right">
                    {confirmedOrder.addressLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#66635D]">Оплата</span>
                  <span className="font-medium text-[#141413] text-right">
                    {PAYMENT_LABELS[confirmedOrder.paymentMethod]}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#E7E4DC] space-y-2">
                  {confirmedOrder.items.map((item) => (
                    <div key={item.key} className="flex justify-between gap-3 text-xs">
                      <span className="text-[#141413]">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="tabular-nums font-medium text-[#141413]">
                        {formatPriceUAH((item.unitPrice + item.addonsTotal) * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-[#E7E4DC] flex justify-between items-baseline font-bold text-[#141413]">
                  <span>Разом</span>
                  <span className="text-lg tabular-nums">
                    {formatPriceUAH(confirmedOrder.totals.total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseDrawer}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#141413] hover:bg-[#2A2926] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Повернутися до меню
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
