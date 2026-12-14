import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search, Trash2, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useDebounce } from '../hooks/useDebounce';
import { searchProductsApi } from '../services/productApi';
import { formatPrice } from '../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';

export default function SearchBar({ onNavigate }) {
  const { products, searchHistory, addSearchHistory, removeSearchHistoryItem, clearSearchHistory } =
    useCatalog();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [apiMatches, setApiMatches] = useState([]);
  const [searchingApi, setSearchingApi] = useState(false);
  const containerRef = useRef(null);
  const navigate = useNavigate();

  const debouncedQuery = useDebounce(query, 240);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (q.length < 2) {
      setApiMatches([]);
      setSearchingApi(false);
      return;
    }

    const controller = new AbortController();
    setSearchingApi(true);
    searchProductsApi(q, { limit: 6, signal: controller.signal })
      .then((res) => {
        setApiMatches(res.products || []);
      })
      .catch(() => {
        // Silent fallback to local normalized catalog search
      })
      .finally(() => {
        setSearchingApi(false);
      });

    return () => controller.abort();
  }, [debouncedQuery]);

  const suggestions = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];

    const localMatches = products.filter((p) => {
      const hay = `${getProductTitle(p)} ${p.brand} ${p.category} ${p.subcategory || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });

    const deduped = new Map();
    [...localMatches, ...apiMatches].forEach((item) => {
      if (!deduped.has(String(item.id))) {
        deduped.set(String(item.id), item);
      }
    });

    return Array.from(deduped.values()).slice(0, 6);
  }, [debouncedQuery, products, apiMatches]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    addSearchHistory(trimmed);
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    if (onNavigate) onNavigate();
  };

  const handleSelectProduct = (product) => {
    addSearchHistory(getProductTitle(product));
    setOpen(false);
    setQuery('');
    navigate(`/product/${product.id}`);
    if (onNavigate) onNavigate();
  };

  const handleHistoryClick = (term) => {
    setQuery(term);
    addSearchHistory(term);
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(term)}`);
    if (onNavigate) onNavigate();
  };

  const trimmedQuery = query.trim();

  return (
    <div className="search-container" ref={containerRef}>
      <form className="search-input-wrap" onSubmit={handleSubmit}>
        <Search size={17} className="search-icon" />
        <input
          type="search"
          className="search-input"
          placeholder="Search products, brands, departments..."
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
              setOpen(true);
            }}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </form>

      {open && !trimmedQuery && searchHistory.length > 0 && (
        <div className="search-suggestions" role="listbox" aria-label="Recent searches">
          <div className="search-history-header">
            <span>Recent Searches</span>
            <button
              type="button"
              className="search-history-clear"
              onClick={clearSearchHistory}
            >
              <Trash2 size={12} />
              <span>Clear history</span>
            </button>
          </div>
          {searchHistory.map((term) => (
            <div key={term} className="search-history-row">
              <button
                type="button"
                className="search-history-term"
                onClick={() => handleHistoryClick(term)}
              >
                <Clock size={14} color="var(--text-muted)" />
                <span>{term}</span>
              </button>
              <button
                type="button"
                className="search-history-remove"
                onClick={() => removeSearchHistoryItem(term)}
                aria-label={`Remove ${term} from search history`}
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {open && trimmedQuery && (
        <div className="search-suggestions" role="listbox" aria-label="Search suggestions">
          {suggestions.length > 0 ? (
            <>
              {suggestions.map((item) => {
                const title = getProductTitle(item);
                const price = getSellingPrice(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="search-suggestion-item"
                    onClick={() => handleSelectProduct(item)}
                  >
                    <img
                      src={item.thumbnail}
                      alt={title}
                      className="search-suggestion-img"
                      loading="lazy"
                      onError={handleProductImageError}
                    />
                    <div className="search-suggestion-info">
                      <div className="search-suggestion-name">{title}</div>
                      <div className="search-suggestion-meta">
                        {item.brand} · {item.category}
                        {item.subcategory ? ` / ${item.subcategory}` : ''}
                      </div>
                    </div>
                    <div className="search-suggestion-price">{formatPrice(price)}</div>
                  </button>
                );
              })}
              <button type="button" className="search-footer-btn" onClick={handleSubmit}>
                View all search results for &ldquo;{trimmedQuery}&rdquo;
              </button>
            </>
          ) : (
            <div
              style={{
                padding: '16px',
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
                textAlign: 'center'
              }}
            >
              {searchingApi
                ? `Searching catalog for "${trimmedQuery}"...`
                : `No matching products found for "${trimmedQuery}".`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
