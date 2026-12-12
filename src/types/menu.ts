export type MenuSection = 'kitchen' | 'bar';

export type CategoryId =
  | 'all'
  | 'dimsum'
  | 'duck'
  | 'wok'
  | 'soups'
  | 'starters'
  | 'desserts'
  | 'tea'
  | 'lemonades'
  | 'bar';

export type SpiceLevel = 'mild' | 'medium' | 'hot';

export type DietaryFilter = 'all' | 'spicy' | 'vegetarian';

export type FulfillmentMode = 'delivery' | 'pickup';

export type PaymentMethod = 'card_online' | 'card_courier' | 'cash';

export type UtensilType = 'chopsticks' | 'fork';

export interface DishAddon {
  id: string;
  name: string;
  price: number;
}

export interface Dish {
  id: string;
  name: string;
  chineseName: string;
  hanziGlyph: string;
  section: MenuSection;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  weight: string;
  price: number;
  description: string;
  ingredients: string[];
  image?: string;
  featured?: boolean;
  isSpicy?: boolean;
  defaultSpice?: SpiceLevel;
  allowSpiceChoice?: boolean;
  isVegetarian?: boolean;
  tag?: string;
  addons?: DishAddon[];
}

export interface CategoryDefinition {
  id: CategoryId;
  label: string;
  section: MenuSection | 'both';
}

export interface PickupBranch {
  id: string;
  name: string;
  address: string;
  hours: string;
  prepMinutes: string;
}

export interface DeliveryAddress {
  street: string;
  building: string;
  apartment: string;
  comment: string;
}

export interface CartItem {
  key: string;
  dishId: string;
  name: string;
  weight: string;
  unitPrice: number;
  image?: string;
  hanziGlyph: string;
  quantity: number;
  spiceLevel?: SpiceLevel;
  addonIds: string[];
  addonNames: string[];
  addonsTotal: number;
}

export interface OrderTotals {
  itemCount: number;
  subtotal: number;
  pickupDiscount: number;
  promoDiscount: number;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  freeDeliveryRemaining: number;
  total: number;
  appliedPromoCode: string | null;
  appliedPromoLabel: string | null;
  promoError: string | null;
}

export interface CheckoutFormData {
  customerName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  utensilType: UtensilType;
  utensilsCount: number;
  comment: string;
}

export interface CheckoutValidationErrors {
  customerName?: string;
  phone?: string;
  address?: string;
}

export interface ConfirmedOrder {
  id: string;
  createdAt: string;
  mode: FulfillmentMode;
  addressLabel: string;
  estimatedTime: string;
  customerName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  utensilType: UtensilType;
  utensilsCount: number;
  comment: string;
  items: CartItem[];
  totals: OrderTotals;
}
