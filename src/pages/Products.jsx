import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { products } from '../data/products';
import { categories } from '../data/categories';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import SkeletonCard from '../components/SkeletonCard';
import Breadcrumbs from '../components/Breadcrumbs';

const PAGE_SIZE = 12;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialBrand = searchParams.get('brand') || 'All';
  const initialSort = searchParams.get('sort') || 'popularity';
  const searchQuery = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [maxPrice, setMaxPrice] = useState(2500);
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'All');
    setSelectedBrand(searchParams.get('brand') || 'All');
    setSortBy(searchParams.get('sort') || 'popularity');
    setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(timer);
  }, [selectedCategory, selectedBrand, maxPrice, minRating, inStockOnly, sortBy, searchQuery]);

  const allBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return ['All', ...Array.from(set).sort()];
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        sorted.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case 'top-rated':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'popularity':
      default:
        sorted.sort((a, b) => b.popularity - a.popularity);
        break;
    }

    return sorted;
  }, [selectedCategory, selectedBrand, maxPrice, minRating, inStockOnly, sortBy, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPrice(2500);
    setMinRating(0);
    setInStockOnly(false);
    setSortBy('popularity');
    setCurrentPage(1);
    setSearchParams({});
  };

  return (
    <div className="container section-sm page-enter">
      <Breadcrumbs
        items={[
          { label: 'Products', to: '/products' },
          ...(selectedCategory !== 'All' ? [{ label: selectedCategory }] : [])
        ]}
      />

      <div style={{ marginBottom: 24 }}>
        <h1 className="section-title">
          {searchQuery
            ? `Search Results for "${searchQuery}"`
            : selectedCategory !== 'All'
            ? selectedCategory
            : 'All Products'}
        </h1>
        <p className="section-subtitle">
          Showing {filteredProducts.length} curated item{filteredProducts.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="catalog-layout">
        <aside className={`filters-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
          <div className="filter-header">
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Filters</h2>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={resetAllFilters}
              style={{ padding: '4px 8px' }}
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Category</div>
            <div className="filter-options">
              {['All', ...categories.map((c) => c.slug)].map((cat) => (
                <label key={cat} className="filter-check-label">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === cat}
                    onChange={() => {
                      setSelectedCategory(cat);
                      setCurrentPage(1);
                    }}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">
              Max Price: <span style={{ color: 'var(--accent-primary)' }}>${maxPrice}</span>
            </div>
            <input
              type="range"
              min="20"
              max="2500"
              step="20"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              style={{ width: '100%', accentColor: 'var(--accent-primary)' }}
              aria-label="Maximum price"
            />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                marginTop: 4
              }}
            >
              <span>$20</span>
              <span>$2,500</span>
            </div>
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
            <div className="filter-group-title">Minimum Rating</div>
            <div className="filter-options">
              {[
                { label: 'All Ratings', value: 0 },
                { label: '4.5★ & above', value: 4.5 },
                { label: '4.0★ & above', value: 4.0 }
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
                <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
              </button>

              {searchQuery && (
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
                <option value="popularity">Popularity</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="top-rated">Top Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="empty-state">
              <h3>No products match your filters</h3>
              <p>
                Try widening your price range, clearing the search term, or resetting your active
                filters.
              </p>
              <button type="button" className="btn btn-primary" onClick={resetAllFilters}>
                Reset All Filters
              </button>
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
                    disabled={currentPage === 1}
                    onClick={() => {
                      setCurrentPage((p) => p - 1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const page = idx + 1;
                    return (
                      <button
                        key={page}
                        type="button"
                        className={`page-btn ${currentPage === page ? 'is-active' : ''}`}
                        onClick={() => {
                          setCurrentPage(page);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    className="page-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => {
                      setCurrentPage((p) => p + 1);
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
