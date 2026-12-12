import { Search, X } from 'lucide-react';
import { BAR_CATEGORIES, KITCHEN_CATEGORIES } from '../data/menuData';
import type { CategoryId, DietaryFilter, MenuSection } from '../types/menu';

interface MenuToolbarProps {
  menuSection: MenuSection;
  onMenuSectionChange: (section: MenuSection) => void;
  activeCategory: CategoryId;
  onCategoryChange: (category: CategoryId) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  dietaryFilter: DietaryFilter;
  onDietaryFilterChange: (filter: DietaryFilter) => void;
}

export function MenuToolbar({
  menuSection,
  onMenuSectionChange,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchQueryChange,
  dietaryFilter,
  onDietaryFilterChange,
}: MenuToolbarProps) {
  const categories = menuSection === 'kitchen' ? KITCHEN_CATEGORIES : BAR_CATEGORIES;

  return (
    <div
      id="menu-catalog"
      className="md:sticky md:top-16 z-30 bg-[#FAF9F6]/95 backdrop-blur-sm border-y border-[#E7E4DC]"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3.5">
        {/* Row 1: Primary Menu Switcher + Search + Dietary Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          {/* Menu vs Tea & Bar headline switcher (nod to shtehen's bold Menu / Bar Menu tabs) */}
          <div role="tablist" aria-label="Розділи меню" className="flex items-baseline gap-6">
            <button
              type="button"
              role="tab"
              aria-selected={menuSection === 'kitchen'}
              onClick={() => onMenuSectionChange('kitchen')}
              className={`font-display text-2xl sm:text-3xl font-bold leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224] ${
                menuSection === 'kitchen'
                  ? 'text-[#141413]'
                  : 'text-[#66635D]/55 hover:text-[#141413]/80'
              }`}
            >
              Меню кухні
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={menuSection === 'bar'}
              onClick={() => onMenuSectionChange('bar')}
              className={`font-display text-2xl sm:text-3xl font-bold leading-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C53224] ${
                menuSection === 'bar'
                  ? 'text-[#141413]'
                  : 'text-[#66635D]/55 hover:text-[#141413]/80'
              }`}
            >
              Чай та бар
            </button>
          </div>

          {/* Search & Dietary Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-72">
              <label htmlFor="dish-search-input" className="sr-only">
                Пошук страв у меню
              </label>
              <Search
                className="w-4 h-4 text-[#66635D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="dish-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder="Пошук страв..."
                className="w-full min-h-[40px] pl-10 pr-9 py-2 rounded-lg bg-white border border-[#E7E4DC] text-sm text-[#141413] placeholder:text-[#66635D]/80 focus:outline-none focus:border-[#141413]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchQueryChange('')}
                  aria-label="Очистити пошук"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-md text-[#66635D] hover:text-[#141413] cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {menuSection === 'kitchen' && (
              <div
                role="group"
                aria-label="Фільтр за смаком"
                className="inline-flex items-center p-1 bg-[#F2F0EA] rounded-lg shrink-0"
              >
                {(
                  [
                    { id: 'all', label: 'Усі' },
                    { id: 'spicy', label: 'Гострі' },
                    { id: 'vegetarian', label: 'Вегетаріанські' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={dietaryFilter === item.id}
                    onClick={() => onDietaryFilterChange(item.id)}
                    className={`min-h-[32px] px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      dietaryFilter === item.id
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-[#66635D] hover:text-[#141413]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Row 2: Horizontal Category Navigation */}
        <div
          role="navigation"
          aria-label="Категорії страв"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C53224] ${
                  isActive
                    ? 'bg-[#141413] text-white'
                    : 'bg-transparent text-[#66635D] hover:bg-[#EFECE4] hover:text-[#141413]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
