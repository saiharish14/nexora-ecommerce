import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import {
  getProductTitle,
  getSellingPrice,
  resolveDepartmentFilter
} from '../utils/productHelpers';
import { scoreSearchRelevance } from '../utils/recommendationEngine';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import SkeletonCard from '../components/SkeletonCard';
import Breadcrumbs from '../components/Breadcrumbs';

const PAGE_SIZE = 12;

export default function Products({
  forcedCategory = null,
  forcedSearchQuery = null,
  customBreadcrumbs = null
}) {
  const { products, categories, loading, fromFallback, error, reloadCatalog, addSearchHistory } =
    useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategoryParam = forcedCategory || searchParams.get('category') || 'All';
  const resolved = useMemo(
    () => resolveDepartmentFilter(rawCategoryParam, categories),
    [rawCategoryParam, categories]
  );

  const initialSubcategory = searchParams.get('subcategory') || resolved.subcategory || 'All';
  const initialBrand = searchParams.get('brand') || 'All';
  const searchQuery =
    forcedSearchQuery !== null ? forcedSearchQuery : searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || (searchQuery ? 'relevance' : 'recommended');

  const catalogMaxPrice = useMemo(() => {
    const highest = products.reduce((max, p) => Math.max(max, getSellingPrice(p)), 0);
    return Math.max(3500, Math.ceil(highest / 500) * 500);
  }, [products]);

  const [selectedCategory, setSelectedCategory] = useState(resolved.department);
  const [selectedSubcategory, setSelectedSubcategory] = useState(initialSubcategory);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(catalogMaxPrice);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setMaxPrice((prev) => (prev <= 3500 || prev >= catalogMaxPrice - 500 ? catalogMaxPrice : prev));
  }, [catalogMaxPrice]);

  useEffect(() => {
    setSelectedCategory(resolved.department);
    setSelectedSubcategory(searchParams.get('subcategory') || resolved.subcategory || 'All');
    setSelectedBrand(searchParams.get('brand') || 'All');
    setSortBy(searchParams.get('sort') || (searchQuery ? 'relevance' : 'recommended'));
    setCurrentPage(1);
  }, [resolved.department, resolved.subcategory, searchParams, searchQuery]);

  useEffect(() => {
    if (searchQuery.trim()) {
      addSearchHistory(searchQuery.trim());
    }
  }, [searchQuery, addSearchHistory]);

  const activeDepartmentObj = useMemo(
    () => categories.find((c) => c.name === selectedCategory) || null,
    [selectedCategory, categories]
  );

  const availableSubcategories = useMemo(() => {
    if (activeDepartmentObj) {
      return activeDepartmentObj.subcategories;
    }
    return [];
  }, [activeDepartmentObj]);

  const allBrands = useMemo(() => {
    const scope =
      selectedCategory === 'All'
        ? products
        : products.filter((p) => p.category === selectedCategory);
    const set = new Set(scope.map((p) => p.brand).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [products, selectedCategory]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      const price = getSellingPrice(p);
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedSubcategory !== 'All' && p.subcategory !== selectedSubcategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (price < minPrice) return false;
      if (price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && (Number(p.stock) || 0) <= 0) return false;
      if (q) {
        if (scoreSearchRelevance(p, q) <= 0) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'relevance':
        if (q) {
          sorted.sort((a, b) => scoreSearchRelevance(b, q) - scoreSearchRelevance(a, q));
        } else {
          sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        }
        break;
      case 'price-asc':
        sorted.sort((a, b) => getSellingPrice(a) - getSellingPrice(b));
        break;
      case 'price-desc':
        sorted.sort((a, b) => getSellingPrice(b) - getSellingPrice(a));
        break;
      case 'newest':
        sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      case 'top-rated':
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'popularity':
        sorted.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
        break;
      case 'recommended':
      default:
        sorted.sort((a, b) => {
          const scoreA = (a.isFeatured ? 30 : 0) + (a.isBestSeller ? 15 : 0) + (a.popularity || 0);
          const scoreB = (b.isFeatured ? 30 : 0) + (b.isBestSeller ? 15 : 0) + (b.popularity || 0);
          return scoreB - scoreA;
        });
        break;
    }

    return sorted;
  }, [
    products,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
    searchQuery
  ]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (!forcedCategory && selectedCategory !== 'All') count++;
    if (selectedSubcategory !== 'All') count++;
    if (selectedBrand !== 'All') count++;
    if (minPrice > 0) count++;
    if (maxPrice < catalogMaxPrice) count++;
    if (minRating > 0) count++;
    if (inStockOnly) count++;
    return count;
  }, [
    forcedCategory,
    selectedCategory,
    selectedSubcategory,
    selectedBrand,
    minPrice,
    maxPrice,
    catalogMaxPrice,
    minRating,
    inStockOnly
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const visiblePages = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = new Set([1, totalPages, safePage, safePage - 1, safePage + 1]);
    return Array.from(pages)
      .filter((p) => p >= 1 && p <= totalPages)
      .sort((a, b) => a - b);
  }, [totalPages, safePage]);

  const resetAllFilters = () => {
    if (!forcedCategory) setSelectedCategory('All');
    setSelectedSubcategory('All');
    setSelectedBrand('All');
    setMinPrice(0);
    setMaxPrice(catalogMaxPrice);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('recommended');
    setCurrentPage(1);
    if (!forcedCategory && !forcedSearchQuery) {
      setSearchParams({});
    } else if (forcedSearchQuery) {
      setSearchParams({ q: forcedSearchQuery });
    } else {
      setSearchParams({});
    }
  };

  const breadcrumbs =
    customBreadcrumbs ||
    [
      { label: 'Products', to: '/products' },
      ...(selectedCategory !== 'All' ? [{ label: selectedCategory }] : [])
    ];

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs items={breadcrumbs} />

      {fromFallback && error && (
        <div className="api-notice-banner" style={{ marginBottom: 18 }}>
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={reloadCatalog}>
            <RefreshCw size={14} />
            <span>Retry Sync</span>
          </button>
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <h1 className="section-title">
          {searchQuery
            ? `Search Results for "${searchQuery}"`
            : selectedCategory !== 'All'
            ? selectedCategory
            : 'All Products'}
        </h1>
        <p className="section-subtitle">
          {activeDepartmentObj?.tagline
            ? `${activeDepartmentObj.tagline} · `
            : ''}
          Showing <strong>{filteredProducts.length}</strong> matching product
          {filteredProducts.length === 1 ? '' : 's'}
          {activeFilterCount > 0 ? ` (${activeFilterCount} active filter${activeFilterCount > 1 ? 's' : ''})` : ''}
        </p>
      </div>

      {/* Subcategory Pill Navigation */}
      {availableSubcategories.length > 0 && (
        <div className="subcategory-pills" role="navigation" aria-label="Subcategories">
          <button
            type="button"
            className={`subcategory-pill ${selectedSubcategory === 'All' ? 'is-active' : ''}`}
            onClick={() => {
              setSelectedSubcategory('All');
              setCurrentPage(1);
            }}
          >
            All {selectedCategory}
          </button>
          {availableSubcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`subcategory-pill ${selectedSubcategory === sub ? 'is-active' : ''}`}
              onClick={() => {
                setSelectedSubcategory(sub);
                setCurrentPage(1);
              }}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      <div className="catalog-layout">
        <aside className={`filters-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
          <div className="filter-header">
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={resetAllFilters}
              style={{ padding: '4px 8px' }}
            >
              <RotateCcw size={13} />
              <span>Clear All</span>
            </button>
          </div>

          {!forcedCategory && (
            <div className="filter-group">
              <div className="filter-group-title">Department</div>
              <div className="filter-options">
                {['All', ...categories.map((c) => c.name)].map((cat) => (
                  <label key={cat} className="filter-check-label">
                    <input
                      type="radio"
                      name="category"
                      checked={selectedCategory === cat}
                      onChange={() => {
                        setSelectedCategory(cat);
                        setSelectedSubcategory('All');
                        setSelectedBrand('All');
                        setCurrentPage(1);
                      }}
                    />
                    <span>{cat}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {availableSubcategories.length > 0 && (
            <div className="filter-group">
              <div className="filter-group-title">Subcategory</div>
              <select
                className="form-select"
                value={selectedSubcategory}
                onChange={(e) => {
                  setSelectedSubcategory(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Filter by subcategory"
              >
                <option value="All">All Subcategories</option>
                {availableSubcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="filter-group">
            <div className="filter-group-title">Price Range ($)</div>
            <div className="price-range-inputs">
              <div>
                <label className="price-range-label" htmlFor="min-price-input">
                  Min
                </label>
                <input
                  id="min-price-input"
                  type="number"
                  min="0"
                  max={maxPrice}
                  className="form-input price-mini-input"
                  value={minPrice}
                  onChange={(e) => {
                    const val = Math.max(0, Number(e.target.value) || 0);
                    setMinPrice(Math.min(val, maxPrice));
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div>
                <label className="price-range-label" htmlFor="max-price-input">
                  Max
                </label>
                <input
                  id="max-price-input"
                  type="number"
                  min={minPrice}
                  max={catalogMaxPrice}
                  className="form-input price-mini-input"
                  value={maxPrice}
                  onChange={(e) => {
                    const val = Math.max(minPrice, Number(e.target.value) || 0);
                    setMaxPrice(val);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
            <input
              type="range"
              min="0"
              max={catalogMaxPrice}
              step="50"
              value={Math.min(catalogMaxPrice, maxPrice)}
              onChange={(e) => {
                const nextMax = Number(e.target.value);
                setMaxPrice(nextMax);
                if (minPrice > nextMax) setMinPrice(0);
                setCurrentPage(1);
              }}
              style={{ width: '100%', accentColor: 'var(--accent-primary)', marginTop: 10 }}
              aria-label="Maximum price slider"
            />
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Brand</div>
            <select
              className="form-select"
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by brand"
            >
              {allBrands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand === 'All' ? 'All Brands' : brand}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Customer Rating</div>
            <div className="filter-options">
              {[
                { label: 'All Ratings', value: 0 },
                { label: '4.5★ & above', value: 4.5 },
                { label: '4.0★ & above', value: 4.0 },
                { label: '3.5★ & above', value: 3.5 }
              ].map((opt) => (
                <label key={opt.value} className="filter-check-label">
                  <input
                    type="radio"
                    name="rating"
                    checked={minRating === opt.value}
                    onChange={() => {
                      setMinRating(opt.value);
                      setCurrentPage(1);
                    }}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Availability</div>
            <label className="filter-check-label">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setCurrentPage(1);
                }}
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        <div>
          <div className="catalog-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm mobile-filter-toggle"
                onClick={() => setMobileFiltersOpen((v) => !v)}
              >
                <SlidersHorizontal size={15} />
                <span>
                  {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
                  {activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </span>
              </button>

              {searchQuery && !forcedSearchQuery && (
                <button
                  type="button"
                  className="badge badge-purple"
                  style={{ padding: '6px 12px' }}
                  onClick={() => {
                    const next = new URLSearchParams(searchParams);
                    next.delete('search');
                    setSearchParams(next);
                  }}
                >
                  <span>Search: {searchQuery}</span>
                  <X size={13} />
                </button>
              )}

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={resetAllFilters}
                >
                  <RotateCcw size={13} />
                  <span>Clear All Filters</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="sort-select" style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                Sort by:
              </label>
              <select
                id="sort-select"
                className="form-select"
                style={{ width: 'auto', padding: '8px 12px' }}
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="recommended">Recommended</option>
                <option value="relevance">Relevance / Best Match</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="top-rated">Highest Rated</option>
                <option value="newest">Newest First</option>
                <option value="popularity">Popularity</option>
              </select>
            </div>
          </div>

          {loading && products.length === 0 ? (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="empty-state">
              <h3>No matching products found</h3>
              <p>
                {searchQuery
                  ? `We couldn't find any items matching "${searchQuery}" with your active filters.`
                  : 'Try adjusting your price range, clearing subcategory filters, or resetting all filters.'}
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
                <button type="button" className="btn btn-primary" onClick={resetAllFilters}>
                  Clear All Filters
                </button>
                <Link to="/products" className="btn btn-outline">
                  Browse All Departments
                </Link>
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Popular departments:{' '}
                {categories.slice(0, 4).map((c, i) => (
                  <span key={c.id}>
                    {i > 0 ? ' · ' : ''}
                    <Link
                      to={`/category/${c.slug}`}
                      style={{ color: 'var(--color-primary)', fontWeight: 600 }}
                    >
                      {c.name}
                    </Link>
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination-bar" aria-label="Pagination">
                  <button
                    type="button"
                    className="page-btn"
                    disabled={safePage === 1}
                    onClick={() => {
                      setCurrentPage(safePage - 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Previous
                  </button>

                  {visiblePages.map((page, index) => {
                    const prev = visiblePages[index - 1];
                    const showEllipsis = prev && page - prev > 1;
                    return (
                      <span key={page} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        {showEllipsis && <span className="page-ellipsis">…</span>}
                        <button
                          type="button"
                          className={`page-btn ${safePage === page ? 'is-active' : ''}`}
                          onClick={() => {
                            setCurrentPage(page);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          {page}
                        </button>
                      </span>
                    );
                  })}

                  <button
                    type="button"
                    className="page-btn"
                    disabled={safePage === totalPages}
                    onClick={() => {
                      setCurrentPage(safePage + 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
