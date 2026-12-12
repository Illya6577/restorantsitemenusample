import { useEffect, useMemo, useState } from 'react';
import { BAR_CATEGORIES, DISHES, KITCHEN_CATEGORIES, PICKUP_BRANCHES } from './data/menuData';
import type {
  CartItem,
  CategoryId,
  CheckoutFormData,
  ConfirmedOrder,
  DeliveryAddress,
  DietaryFilter,
  Dish,
  FulfillmentMode,
  MenuSection,
  PickupBranch,
  SpiceLevel,
} from './types/menu';
import {
  addItemToCart,
  calculateOrderTotals,
  createConfirmedOrder,
  filterDishes,
  formatUkrainianPositions,
  getDishTotalQuantityInCart,
  removeCartItem,
  updateCartItemQuantity,
} from './utils/orderLogic';
import { Header } from './components/Header';
import { HeroStorefront } from './components/HeroStorefront';
import { MenuToolbar } from './components/MenuToolbar';
import { DishCard } from './components/DishCard';
import { DishDetailModal } from './components/DishDetailModal';
import { AddressModal } from './components/AddressModal';
import { CartDrawer } from './components/CartDrawer';
import { OrderHistoryDrawer } from './components/OrderHistoryDrawer';
import { DeliveryInfoSection } from './components/DeliveryInfoSection';

const STORAGE_KEYS = {
  cart: 'xian_cart_v1',
  mode: 'xian_mode_v1',
  address: 'xian_address_v1',
  branchId: 'xian_branch_v1',
  orders: 'xian_orders_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [menuSection, setMenuSection] = useState<MenuSection>('kitchen');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>('all');

  const [mode, setMode] = useState<FulfillmentMode>(() =>
    readStorage<FulfillmentMode>(STORAGE_KEYS.mode, 'delivery')
  );
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>(() =>
    readStorage<DeliveryAddress>(STORAGE_KEYS.address, {
      street: '',
      building: '',
      apartment: '',
      comment: '',
    })
  );
  const [selectedBranchId, setSelectedBranchId] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.branchId, PICKUP_BRANCHES[0].id)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<ConfirmedOrder[]>(() =>
    readStorage<ConfirmedOrder[]>(STORAGE_KEYS.orders, [])
  );
  const [promoCode, setPromoCode] = useState('');

  // Modal & Drawer states
  const [activeDish, setActiveDish] = useState<Dish | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const selectedBranch: PickupBranch = useMemo(
    () => PICKUP_BRANCHES.find((b) => b.id === selectedBranchId) ?? PICKUP_BRANCHES[0],
    [selectedBranchId]
  );

  // Sync state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.mode, JSON.stringify(mode));
    } catch {
      // ignore
    }
  }, [mode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.address, JSON.stringify(deliveryAddress));
    } catch {
      // ignore
    }
  }, [deliveryAddress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.branchId, JSON.stringify(selectedBranchId));
    } catch {
      // ignore
    }
  }, [selectedBranchId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  const totals = useMemo(
    () => calculateOrderTotals(cart, mode, promoCode),
    [cart, mode, promoCode]
  );

  const filteredDishes = useMemo(
    () =>
      filterDishes(DISHES, {
        menuSection,
        category: activeCategory,
        searchQuery,
        dietaryFilter,
      }),
    [menuSection, activeCategory, searchQuery, dietaryFilter]
  );

  const featuredKitchenDishes = useMemo(
    () => DISHES.filter((d) => d.featured && d.section === 'kitchen'),
    []
  );

  const showFeaturedBanner =
    menuSection === 'kitchen' &&
    activeCategory === 'all' &&
    searchQuery.trim() === '' &&
    dietaryFilter === 'all';

  const groupedCategories = useMemo(() => {
    const categoryList = menuSection === 'kitchen' ? KITCHEN_CATEGORIES : BAR_CATEGORIES;
    const realCategories = categoryList.filter((c) => c.id !== 'all');

    return realCategories
      .map((cat) => ({
        category: cat,
        items: filteredDishes.filter((dish) => {
          if (dish.category !== cat.id) return false;
          // Avoid duplicating the 5 featured photo dishes when the signature grid is visible at top
          if (showFeaturedBanner && dish.featured) return false;
          return true;
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [menuSection, filteredDishes, showFeaturedBanner]);

  const handleMenuSectionChange = (nextSection: MenuSection) => {
    setMenuSection(nextSection);
    setActiveCategory('all');
    if (nextSection === 'bar') {
      setDietaryFilter('all');
    }
  };

  const handleQuickAdd = (dish: Dish) => {
    setCart((prev) => addItemToCart(prev, dish, 1, dish.defaultSpice, []));
  };

  const handleQuickDecrement = (dish: Dish) => {
    setCart((prev) => {
      // Find the most recently added variant of this dish in cart
      const matching = [...prev].reverse().find((item) => item.dishId === dish.id);
      if (!matching) return prev;
      return updateCartItemQuantity(prev, matching.key, -1);
    });
  };

  const handleModalAdd = (
    dish: Dish,
    quantity: number,
    spiceLevel?: SpiceLevel,
    addonIds: string[] = []
  ) => {
    setCart((prev) => addItemToCart(prev, dish, quantity, spiceLevel, addonIds));
  };

  const handleUpdateCartQuantity = (itemKey: string, delta: number) => {
    setCart((prev) => updateCartItemQuantity(prev, itemKey, delta));
  };

  const handleRemoveCartItem = (itemKey: string) => {
    setCart((prev) => removeCartItem(prev, itemKey));
  };

  const handleCompleteOrder = (form: CheckoutFormData): ConfirmedOrder => {
    const newOrder = createConfirmedOrder(
      cart,
      totals,
      mode,
      deliveryAddress,
      selectedBranch,
      form
    );
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setPromoCode('');
    return newOrder;
  };

  const handleReorder = (order: ConfirmedOrder) => {
    setCart(order.items.map((item) => ({ ...item })));
    setMode(order.mode);
    setHistoryOpen(false);
    setCartOpen(true);
  };

  const resetFilters = () => {
    setActiveCategory('all');
    setSearchQuery('');
    setDietaryFilter('all');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141413]">
      <Header
        activeMenuSection={menuSection}
        onSelectMenuSection={handleMenuSectionChange}
        onOpenCart={() => setCartOpen(true)}
        onOpenOrderHistory={() => setHistoryOpen(true)}
        cartCount={totals.itemCount}
        cartTotal={totals.total}
        ordersCount={orders.length}
      />

      <main className="flex-1">
        <HeroStorefront
          mode={mode}
          onModeChange={setMode}
          deliveryAddress={deliveryAddress}
          selectedBranch={selectedBranch}
          onOpenAddressModal={() => setAddressModalOpen(true)}
        />

        <MenuToolbar
          menuSection={menuSection}
          onMenuSectionChange={handleMenuSectionChange}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          dietaryFilter={dietaryFilter}
          onDietaryFilterChange={setDietaryFilter}
        />

        {/* Menu Content */}
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 space-y-12">
          {/* Featured Photographed Dishes Grid (default Kitchen landing view) */}
          {showFeaturedBanner && (
            <section
              id="signature-dishes"
              aria-labelledby="signature-heading"
              className="scroll-mt-48"
            >
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-medium text-[#C53224]">Фірмові позиції</p>
                  <h2
                    id="signature-heading"
                    className="font-display text-3xl sm:text-4xl font-bold text-[#141413] leading-tight mt-0.5"
                  >
                    Хіти шефа
                  </h2>
                </div>
                <p className="hidden sm:block text-sm text-[#66635D]">
                  Натисніть на страву, щоб обрати гостроту та соуси
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredKitchenDishes.map((dish) => (
                  <DishCard
                    key={dish.id}
                    dish={dish}
                    variant="photo"
                    quantityInCart={getDishTotalQuantityInCart(cart, dish.id)}
                    onQuickAdd={handleQuickAdd}
                    onQuickDecrement={handleQuickDecrement}
                    onSelectDish={setActiveDish}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Filtered Empty State */}
          {filteredDishes.length === 0 ? (
            <section className="py-16 text-center bg-white border border-[#E7E4DC] rounded-2xl px-6">
              <p className="font-display text-3xl font-bold text-[#141413]">
                Нічого не знайдено
              </p>
              <p className="mt-2 text-sm text-[#66635D]">
                За запитом «{searchQuery || activeCategory}» страв не знайдено. Спробуйте змінити фільтри.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 min-h-[42px] px-5 py-2 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-[#2A2926] transition-colors cursor-pointer"
              >
                Скинути фільтри
              </button>
            </section>
          ) : (
            /* Categorized Menu Sections */
            groupedCategories.map(({ category, items }) => (
              <section key={category.id} aria-labelledby={`cat-heading-${category.id}`}>
                <div className="flex items-baseline justify-between gap-4 mb-5 pb-3 border-b border-[#E7E4DC]">
                  <h2
                    id={`cat-heading-${category.id}`}
                    className="font-display text-2xl sm:text-3xl font-bold text-[#141413]"
                  >
                    {category.label}
                  </h2>
                  <span className="text-xs text-[#66635D] tabular-nums">
                    {formatUkrainianPositions(items.length)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {items.map((dish) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      variant={dish.image ? 'photo' : 'editorial'}
                      quantityInCart={getDishTotalQuantityInCart(cart, dish.id)}
                      onQuickAdd={handleQuickAdd}
                      onQuickDecrement={handleQuickDecrement}
                      onSelectDish={setActiveDish}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        <DeliveryInfoSection onOpenAddressModal={() => setAddressModalOpen(true)} />
      </main>

      {/* Modals & Drawers */}
      <DishDetailModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onAddToCart={handleModalAdd}
      />

      <AddressModal
        isOpen={addressModalOpen}
        mode={mode}
        onModeChange={setMode}
        deliveryAddress={deliveryAddress}
        onSaveAddress={setDeliveryAddress}
        selectedBranch={selectedBranch}
        onSelectBranch={(branch) => setSelectedBranchId(branch.id)}
        onClose={() => setAddressModalOpen(false)}
      />

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        totals={totals}
        mode={mode}
        onModeChange={setMode}
        deliveryAddress={deliveryAddress}
        onSaveAddress={setDeliveryAddress}
        selectedBranch={selectedBranch}
        promoCodeInput={promoCode}
        onApplyPromoCode={setPromoCode}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => {
          setCart([]);
          setPromoCode('');
        }}
        onCompleteOrder={handleCompleteOrder}
        onOpenAddressModal={() => setAddressModalOpen(true)}
      />

      <OrderHistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        orders={orders}
        onReorder={handleReorder}
      />
    </div>
  );
}
