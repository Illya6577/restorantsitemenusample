import { useEffect, useState } from 'react';
import { Check, MapPin, Store, X } from 'lucide-react';
import { PICKUP_BRANCHES, SUGGESTED_STREETS } from '../data/menuData';
import type { DeliveryAddress, FulfillmentMode, PickupBranch } from '../types/menu';

interface AddressModalProps {
  isOpen: boolean;
  mode: FulfillmentMode;
  onModeChange: (mode: FulfillmentMode) => void;
  deliveryAddress: DeliveryAddress;
  onSaveAddress: (address: DeliveryAddress) => void;
  selectedBranch: PickupBranch;
  onSelectBranch: (branch: PickupBranch) => void;
  onClose: () => void;
}

export function AddressModal({
  isOpen,
  mode,
  onModeChange,
  deliveryAddress,
  onSaveAddress,
  selectedBranch,
  onSelectBranch,
  onClose,
}: AddressModalProps) {
  const [street, setStreet] = useState(deliveryAddress.street);
  const [building, setBuilding] = useState(deliveryAddress.building);
  const [apartment, setApartment] = useState(deliveryAddress.apartment);
  const [comment, setComment] = useState(deliveryAddress.comment);
  const [streetError, setStreetError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStreet(deliveryAddress.street);
      setBuilding(deliveryAddress.building);
      setApartment(deliveryAddress.apartment);
      setComment(deliveryAddress.comment);
      setStreetError(null);
    }
  }, [isOpen, deliveryAddress]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleDeliverySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (street.trim().length < 3) {
      setStreetError('Вкажіть назву вулиці у Києві');
      return;
    }
    setStreetError(null);
    onSaveAddress({
      street: street.trim(),
      building: building.trim(),
      apartment: apartment.trim(),
      comment: comment.trim(),
    });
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
        aria-labelledby="address-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-[#FAF9F6] rounded-2xl border border-[#E7E4DC] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-5 bg-white border-b border-[#E7E4DC] flex items-center justify-between gap-4">
          <h2 id="address-modal-title" className="font-display text-2xl font-bold text-[#141413]">
            {mode === 'delivery' ? 'Адреса доставки' : 'Оберіть ресторан'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрити вибір адреси"
            className="w-10 h-10 rounded-lg hover:bg-[#F2F0EA] inline-flex items-center justify-center text-[#141413] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Switcher inside modal too */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F2F0EA] rounded-xl">
            <button
              type="button"
              onClick={() => onModeChange('delivery')}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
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
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                mode === 'pickup'
                  ? 'bg-[#141413] text-white'
                  : 'text-[#66635D] hover:text-[#141413]'
              }`}
            >
              Самовиніс −10%
            </button>
          </div>

          {mode === 'delivery' ? (
            <form onSubmit={handleDeliverySubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="address-street"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Вулиця (Київ) *
                </label>
                <div className="relative">
                  <MapPin
                    className="w-4 h-4 text-[#C53224] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="address-street"
                    type="text"
                    value={street}
                    onChange={(e) => {
                      setStreet(e.target.value);
                      if (streetError) setStreetError(null);
                    }}
                    placeholder="Наприклад, вул. Хрещатик"
                    className={`w-full min-h-[44px] pl-10 pr-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#141413] focus:outline-none ${
                      streetError
                        ? 'border-[#C53224]'
                        : 'border-[#E7E4DC] focus:border-[#141413]'
                    }`}
                  />
                </div>
                {streetError && (
                  <p className="mt-1.5 text-xs font-medium text-[#C53224]">{streetError}</p>
                )}

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {SUGGESTED_STREETS.map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => {
                        setStreet(suggested);
                        setStreetError(null);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#EFECE4] hover:bg-[#E4E0D5] text-xs font-medium text-[#141413] transition-colors cursor-pointer"
                    >
                      {suggested}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="address-building"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Будинок
                  </label>
                  <input
                    id="address-building"
                    type="text"
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    placeholder="22"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E4DC] text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="address-apartment"
                    className="block text-xs font-semibold text-[#141413] mb-1.5"
                  >
                    Квартира / офіс
                  </label>
                  <input
                    id="address-apartment"
                    type="text"
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    placeholder="14"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E4DC] text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="address-comment"
                  className="block text-xs font-semibold text-[#141413] mb-1.5"
                >
                  Під’їзд, поверх або код домофону
                </label>
                <input
                  id="address-comment"
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Наприклад, 2 під’їзд, код 48К"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#E7E4DC] text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#C53224] hover:bg-[#A6271B] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Зберегти адресу доставки
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              {PICKUP_BRANCHES.map((branch) => {
                const isSelected = branch.id === selectedBranch.id;
                return (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      onSelectBranch(branch);
                      onClose();
                    }}
                    className={`w-full p-4 rounded-xl border text-left transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#141413]'
                        : 'bg-white/70 border-[#E7E4DC] hover:border-[#141413]/40'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Store
                        className="w-4 h-4 text-[#C53224] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#141413]">{branch.name}</p>
                        <p className="text-sm text-[#66635D] mt-0.5">{branch.address}</p>
                        <p className="text-xs text-[#66635D] mt-1">
                          {branch.hours} · Готовність {branch.prepMinutes}
                        </p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-[#141413] text-white inline-flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
