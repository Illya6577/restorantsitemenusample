import type {
  CartItem,
  CategoryId,
  CheckoutFormData,
  CheckoutValidationErrors,
  ConfirmedOrder,
  DeliveryAddress,
  DietaryFilter,
  Dish,
  FulfillmentMode,
  MenuSection,
  OrderTotals,
  PickupBranch,
  SpiceLevel,
} from '../types/menu';

export const FREE_DELIVERY_THRESHOLD = 900;
export const STANDARD_DELIVERY_FEE = 90;
export const PICKUP_DISCOUNT_RATE = 0.1;

export interface MenuFilterCriteria {
  menuSection: MenuSection;
  category: CategoryId;
  searchQuery: string;
  dietaryFilter: DietaryFilter;
}

export function buildCartKey(
  dishId: string,
  spiceLevel?: SpiceLevel,
  addonIds: string[] = []
): string {
  const sortedAddons = [...addonIds].sort().join(',');
  return `${dishId}::${spiceLevel ?? 'default'}::${sortedAddons}`;
}

export function addItemToCart(
  cart: CartItem[],
  dish: Dish,
  quantity: number = 1,
  spiceLevel?: SpiceLevel,
  addonIds: string[] = []
): CartItem[] {
  const safeQty = Math.max(1, Math.floor(quantity));
  const resolvedSpice = dish.allowSpiceChoice ? (spiceLevel ?? dish.defaultSpice ?? 'mild') : undefined;
  const availableAddons = dish.addons ?? [];
  const selectedAddons = availableAddons.filter((addon) => addonIds.includes(addon.id));
  const normalizedAddonIds = selectedAddons.map((a) => a.id).sort();
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const key = buildCartKey(dish.id, resolvedSpice, normalizedAddonIds);

  const existingIndex = cart.findIndex((item) => item.key === key);
  if (existingIndex >= 0) {
    return cart.map((item, idx) =>
      idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
    );
  }

  return [
    ...cart,
    {
      key,
      dishId: dish.id,
      name: dish.name,
      weight: dish.weight,
      unitPrice: dish.price,
      image: dish.image,
      hanziGlyph: dish.hanziGlyph,
      quantity: safeQty,
      spiceLevel: resolvedSpice,
      addonIds: normalizedAddonIds,
      addonNames: selectedAddons.map((a) => a.name),
      addonsTotal,
    },
  ];
}

export function updateCartItemQuantity(
  cart: CartItem[],
  itemKey: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) =>
      item.key === itemKey ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
}

export function removeCartItem(cart: CartItem[], itemKey: string): CartItem[] {
  return cart.filter((item) => item.key !== itemKey);
}

export function getDishTotalQuantityInCart(cart: CartItem[], dishId: string): number {
  return cart
    .filter((item) => item.dishId === dishId)
    .reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateOrderTotals(
  cart: CartItem[],
  mode: FulfillmentMode,
  rawPromoCode: string = ''
): OrderTotals {
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.unitPrice + item.addonsTotal) * item.quantity,
    0
  );

  const pickupDiscount =
    mode === 'pickup' ? Math.round(subtotal * PICKUP_DISCOUNT_RATE) : 0;

  const normalizedPromo = rawPromoCode.trim().toUpperCase();
  let promoDiscount = 0;
  let appliedPromoCode: string | null = null;
  let appliedPromoLabel: string | null = null;
  let promoError: string | null = null;

  if (normalizedPromo.length > 0 && subtotal > 0) {
    if (normalizedPromo === 'XIAN10') {
      promoDiscount = Math.round((subtotal - pickupDiscount) * 0.1);
      appliedPromoCode = 'XIAN10';
      appliedPromoLabel = 'Промокод XIAN10 (−10%)';
    } else if (normalizedPromo === 'WOK150') {
      if (subtotal >= 800) {
        promoDiscount = 150;
        appliedPromoCode = 'WOK150';
        appliedPromoLabel = 'Промокод WOK150 (−150 ₴)';
      } else {
        promoError = 'Промокод WOK150 діє для замовлень від 800 ₴';
      }
    } else {
      promoError = 'Промокод не знайдено. Спробуйте XIAN10 або WOK150';
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - pickupDiscount - promoDiscount);
  const deliveryFee =
    mode === 'delivery' && itemCount > 0 && discountedSubtotal < FREE_DELIVERY_THRESHOLD
      ? STANDARD_DELIVERY_FEE
      : 0;

  const freeDeliveryRemaining =
    mode === 'delivery'
      ? Math.max(0, FREE_DELIVERY_THRESHOLD - discountedSubtotal)
      : 0;

  const total = discountedSubtotal + deliveryFee;

  return {
    itemCount,
    subtotal,
    pickupDiscount,
    promoDiscount,
    deliveryFee,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
    freeDeliveryRemaining,
    total,
    appliedPromoCode,
    appliedPromoLabel,
    promoError,
  };
}

export function filterDishes(dishes: Dish[], criteria: MenuFilterCriteria): Dish[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return dishes.filter((dish) => {
    if (dish.section !== criteria.menuSection) {
      return false;
    }
    if (criteria.category !== 'all' && dish.category !== criteria.category) {
      return false;
    }
    if (criteria.dietaryFilter === 'spicy' && !dish.isSpicy) {
      return false;
    }
    if (criteria.dietaryFilter === 'vegetarian' && !dish.isVegetarian) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        dish.name,
        dish.description,
        dish.categoryLabel,
        ...dish.ingredients,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

export function formatDeliveryAddress(address: DeliveryAddress): string {
  const street = address.street.trim();
  const building = address.building.trim();
  const apartment = address.apartment.trim();
  if (!street) return '';
  const parts = [street];
  if (building) parts.push(`буд. ${building}`);
  if (apartment) parts.push(`кв. ${apartment}`);
  return parts.join(', ');
}

export function validateCheckoutForm(
  form: CheckoutFormData,
  mode: FulfillmentMode,
  address: DeliveryAddress
): { isValid: boolean; errors: CheckoutValidationErrors } {
  const errors: CheckoutValidationErrors = {};

  if (form.customerName.trim().length < 2) {
    errors.customerName = 'Вкажіть ваше ім’я (мінімум 2 символи)';
  }

  const digitsOnly = form.phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 13) {
    errors.phone = 'Вкажіть коректний номер телефону (наприклад, +380 67 123 45 67)';
  }

  if (mode === 'delivery' && address.street.trim().length < 3) {
    errors.address = 'Вкажіть вулицю та номер будинку для доставки';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createConfirmedOrder(
  cart: CartItem[],
  totals: OrderTotals,
  mode: FulfillmentMode,
  address: DeliveryAddress,
  branch: PickupBranch,
  form: CheckoutFormData,
  now: Date = new Date()
): ConfirmedOrder {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const addressLabel =
    mode === 'delivery'
      ? formatDeliveryAddress(address)
      : `${branch.name} · ${branch.address}`;

  return {
    id: `CN-${randomSuffix}`,
    createdAt: now.toISOString(),
    mode,
    addressLabel,
    estimatedTime: mode === 'delivery' ? '40–55 хв' : branch.prepMinutes,
    customerName: form.customerName.trim(),
    phone: form.phone.trim(),
    paymentMethod: form.paymentMethod,
    utensilType: form.utensilType,
    utensilsCount: form.utensilsCount,
    comment: form.comment.trim(),
    items: cart.map((item) => ({ ...item })),
    totals: { ...totals },
  };
}

export function formatPriceUAH(amount: number): string {
  return `${amount.toLocaleString('uk-UA')} ₴`;
}

export function formatUkrainianPositions(count: number): string {
  const abs = Math.abs(count);
  const mod100 = abs % 100;
  const mod10 = abs % 10;
  if (mod100 >= 11 && mod100 <= 14) {
    return `${count} позицій`;
  }
  if (mod10 === 1) {
    return `${count} позиція`;
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return `${count} позиції`;
  }
  return `${count} позицій`;
}

