import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { products } from '../data/products';
import { formatPrice } from '../utils/helpers';

export default function SearchBar({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    if (onNavigate) onNavigate();
  };

  const handleSelectProduct = (productId) => {
    setOpen(false);
    setQuery('');
    navigate(`/product/${productId}`);
    if (onNavigate) onNavigate();
  };

  return (
    <div className="search-container" ref={containerRef}>
      <form className="search-input-wrap" onSubmit={handleSubmit}>
        <Search size={17} className="search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="Search electronics, fashion, shoes, brands..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          aria-label="Search products"
        />
        {query && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </form>

      {open && query.trim() && (
        <div className="search-suggestions" role="listbox">
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="search-suggestion-item"
                  onClick={() => handleSelectProduct(item.id)}
                >
                  <img
                    src={item.thumbnail}
                    alt={item.name}
                    className="search-suggestion-img"
                    loading="lazy"
                  />
                  <div className="search-suggestion-info">
                    <div className="search-suggestion-name">{item.name}</div>
                    <div className="search-suggestion-meta">
                      {item.brand} · {item.category}
                    </div>
                  </div>
                  <div className="search-suggestion-price">{formatPrice(item.price)}</div>
                </button>
              ))}
              <button
                type="button"
                className="search-footer-btn"
                onClick={handleSubmit}
              >
                View all results for &ldquo;{query.trim()}&rdquo;
              </button>
            </>
          ) : (
            <div style={{ padding: '16px', fontSize: '0.86rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              No matching products found for &ldquo;{query.trim()}&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
