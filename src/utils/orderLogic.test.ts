import test from 'node:test';
import assert from 'node:assert/strict';
import { DISHES } from '../data/menuData';
import {
  addItemToCart,
  calculateOrderTotals,
  filterDishes,
  formatDeliveryAddress,
  removeCartItem,
  updateCartItemQuantity,
  validateCheckoutForm,
} from './orderLogic';
import type { CheckoutFormData, DeliveryAddress } from '../types/menu';

const duck = DISHES.find((d) => d.id === 'peking-duck')!;
const kungPao = DISHES.find((d) => d.id === 'kung-pao-chicken')!;
const tea = DISHES.find((d) => d.id === 'shu-puerh')!;

test('addItemToCart merges identical items and separates distinct spice/add-on variants', () => {
  let cart = addItemToCart([], kungPao, 1, 'medium', ['steamed_rice']);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 1);
  assert.equal(cart[0].addonsTotal, 75);

  // Adding same dish + same spice + same add-on increments quantity
  cart = addItemToCart(cart, kungPao, 2, 'medium', ['steamed_rice']);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 3);

  // Adding same dish with hot spice creates a distinct line item
  cart = addItemToCart(cart, kungPao, 1, 'hot', []);
  assert.equal(cart.length, 2);
  assert.equal(cart[1].spiceLevel, 'hot');
});

test('updateCartItemQuantity increments, decrements, and removes at zero', () => {
  let cart = addItemToCart([], duck, 1);
  const key = cart[0].key;

  cart = updateCartItemQuantity(cart, key, 1);
  assert.equal(cart[0].quantity, 2);

  cart = updateCartItemQuantity(cart, key, -2);
  assert.equal(cart.length, 0);

  const populated = addItemToCart([], duck, 1);
  assert.equal(removeCartItem(populated, populated[0].key).length, 0);
});

test('calculateOrderTotals applies delivery fee below 900 UAH and free delivery at >= 900 UAH', () => {
  const smallCart = addItemToCart([], kungPao, 1, 'medium', []);
  const smallTotals = calculateOrderTotals(smallCart, 'delivery');
  assert.equal(smallTotals.subtotal, 330);
  assert.equal(smallTotals.deliveryFee, 90);
  assert.equal(smallTotals.freeDeliveryRemaining, 570);
  assert.equal(smallTotals.total, 420);

  const largeCart = addItemToCart([], duck, 2);
  const largeTotals = calculateOrderTotals(largeCart, 'delivery');
  assert.equal(largeTotals.subtotal, 1180);
  assert.equal(largeTotals.deliveryFee, 0);
  assert.equal(largeTotals.freeDeliveryRemaining, 0);
  assert.equal(largeTotals.total, 1180);
});

test('calculateOrderTotals applies 10% pickup discount and valid promo codes', () => {
  const cart = addItemToCart([], duck, 2); // 1180 UAH
  const pickupTotals = calculateOrderTotals(cart, 'pickup', 'XIAN10');
  // 10% pickup discount = 118 -> remaining 1062 -> XIAN10 10% = 106 -> total 956
  assert.equal(pickupTotals.pickupDiscount, 118);
  assert.equal(pickupTotals.promoDiscount, 106);
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.total, 956);
  assert.equal(pickupTotals.appliedPromoCode, 'XIAN10');

  const invalidPromo = calculateOrderTotals(cart, 'delivery', 'NOPE');
  assert.equal(invalidPromo.promoDiscount, 0);
  assert.ok(invalidPromo.promoError);

  const minThresholdPromo = calculateOrderTotals(addItemToCart([], tea, 1), 'delivery', 'WOK150');
  assert.equal(minThresholdPromo.promoDiscount, 0);
  assert.ok(minThresholdPromo.promoError?.includes('800'));
});

test('filterDishes filters by section, category, dietary flag, and Ukrainian search query', () => {
  const barOnly = filterDishes(DISHES, {
    menuSection: 'bar',
    category: 'all',
    searchQuery: '',
    dietaryFilter: 'all',
  });
  assert.ok(barOnly.length >= 6);
  assert.ok(barOnly.every((d) => d.section === 'bar'));

  const duckSearch = filterDishes(DISHES, {
    menuSection: 'kitchen',
    category: 'all',
    searchQuery: 'пекінськи',
    dietaryFilter: 'all',
  });
  assert.equal(duckSearch.length, 2);
  assert.ok(duckSearch.some((d) => d.id === 'peking-duck'));
  assert.ok(duckSearch.some((d) => d.id === 'xian-tasting-set'));

  const spicyKitchen = filterDishes(DISHES, {
    menuSection: 'kitchen',
    category: 'all',
    searchQuery: '',
    dietaryFilter: 'spicy',
  });
  assert.ok(spicyKitchen.length >= 4);
  assert.ok(spicyKitchen.every((d) => d.isSpicy));
});

test('validateCheckoutForm enforces required fields and respects delivery vs pickup mode', () => {
  const emptyForm: CheckoutFormData = {
    customerName: '',
    phone: '123',
    paymentMethod: 'card_online',
    utensilType: 'chopsticks',
    utensilsCount: 2,
    comment: '',
  };
  const emptyAddress: DeliveryAddress = {
    street: '',
    building: '',
    apartment: '',
    comment: '',
  };

  const invalidDelivery = validateCheckoutForm(emptyForm, 'delivery', emptyAddress);
  assert.equal(invalidDelivery.isValid, false);
  assert.ok(invalidDelivery.errors.customerName);
  assert.ok(invalidDelivery.errors.phone);
  assert.ok(invalidDelivery.errors.address);

  const validForm: CheckoutFormData = {
    customerName: 'Ілля',
    phone: '+380 67 555 44 33',
    paymentMethod: 'card_online',
    utensilType: 'chopsticks',
    utensilsCount: 2,
    comment: '',
  };

  // Pickup does not require street address
  const validPickup = validateCheckoutForm(validForm, 'pickup', emptyAddress);
  assert.equal(validPickup.isValid, true);

  // Delivery requires street address
  const filledAddress: DeliveryAddress = {
    street: 'вул. Хрещатик',
    building: '22',
    apartment: '14',
    comment: '',
  };
  assert.equal(formatDeliveryAddress(filledAddress), 'вул. Хрещатик, буд. 22, кв. 14');
  assert.equal(validateCheckoutForm(validForm, 'delivery', filledAddress).isValid, true);
});

test('formatUkrainianPositions uses proper Ukrainian singular/plural forms', async () => {
  const { formatUkrainianPositions } = await import('./orderLogic');
  assert.equal(formatUkrainianPositions(1), '1 позиція');
  assert.equal(formatUkrainianPositions(2), '2 позиції');
  assert.equal(formatUkrainianPositions(4), '4 позиції');
  assert.equal(formatUkrainianPositions(5), '5 позицій');
  assert.equal(formatUkrainianPositions(12), '12 позицій');
  assert.equal(formatUkrainianPositions(21), '21 позиція');
});

