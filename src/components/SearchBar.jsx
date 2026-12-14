import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Mic, MicOff, Search, Sparkles, Trash2, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useDebounce } from '../hooks/useDebounce';
import { searchProductsApi } from '../services/productApi';
import { formatPrice } from '../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';
import { scoreSearchRelevance } from '../utils/recommendationEngine';

const FALLBACK_SUGGESTIONS = ['Laptops', 'Headphones', 'Air Fryer', 'Skincare', 'Sneakers'];

export default function SearchBar({ onNavigate }) {
  const {
    products,
    categories,
    searchHistory,
    addSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory
  } = useCatalog();

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [apiMatches, setApiMatches] = useState([]);
  const [searchingApi, setSearchingApi] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState('');

  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const navigate = useNavigate();

  const debouncedQuery = useDebounce(query, 240);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      recognitionRef.current?.abort?.();
    };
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

  const matchingDepartments = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    return categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.subcategories || []).some((sub) => sub.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [debouncedQuery, categories]);

  const suggestions = useMemo(() => {
    const q = debouncedQuery.trim();
    if (!q) return [];

    const deduped = new Map();
    [...products, ...apiMatches].forEach((item) => {
      if (!deduped.has(String(item.id))) {
        deduped.set(String(item.id), item);
      }
    });

    return Array.from(deduped.values())
      .map((item) => ({ item, score: scoreSearchRelevance(item, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map((entry) => entry.item);
  }, [debouncedQuery, products, apiMatches]);

  const handleVoiceToggle = () => {
    setVoiceMessage('');

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SpeechRecognition) {
      setOpen(true);
      setVoiceMessage(
        'Voice search is not supported in this browser (supported in Chrome or Edge). Please type your search instead.'
      );
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setOpen(true);
        setVoiceMessage('Listening... speak a product, brand, or department.');
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        const cleaned = transcript.trim();
        setQuery(cleaned);
        setOpen(true);

        if (event.results[0]?.isFinal) {
          setVoiceMessage('Recognized! Edit the text if needed or press Enter to search.');
          inputRef.current?.focus();
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        setOpen(true);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceMessage(
            'Microphone permission was denied. Allow microphone access in your browser or use text search.'
          );
        } else if (event.error === 'no-speech') {
          setVoiceMessage('No speech detected. Try speaking again or type your query.');
        } else {
          setVoiceMessage('Voice recognition could not complete. Please type your search query.');
        }
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setOpen(true);
      setVoiceMessage('Unable to start voice search in this browser. Please use text search.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    addSearchHistory(trimmed);
    setOpen(false);
    setVoiceMessage('');
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    if (onNavigate) onNavigate();
  };

  const handleSelectProduct = (product) => {
    addSearchHistory(getProductTitle(product));
    setOpen(false);
    setQuery('');
    setVoiceMessage('');
    navigate(`/product/${product.id}`);
    if (onNavigate) onNavigate();
  };

  const handleHistoryClick = (term) => {
    setQuery(term);
    addSearchHistory(term);
    setOpen(false);
    setVoiceMessage('');
    navigate(`/search?q=${encodeURIComponent(term)}`);
    if (onNavigate) onNavigate();
  };

  const handleDeptClick = (slug) => {
    setOpen(false);
    setVoiceMessage('');
    navigate(`/category/${slug}`);
    if (onNavigate) onNavigate();
  };

  const trimmedQuery = query.trim();
  const showDropdown =
    open && (Boolean(voiceMessage) || Boolean(trimmedQuery) || searchHistory.length > 0);

  return (
    <div className="search-container" ref={containerRef}>
      <form className="search-input-wrap" onSubmit={handleSubmit}>
        <Search size={17} className="search-icon" />
        <input
          ref={inputRef}
          type="search"
          className="search-input search-input-with-mic"
          placeholder="Search products, brands, or use voice..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            if (voiceMessage) setVoiceMessage('');
          }}
          onFocus={() => setOpen(true)}
          aria-label="Search products"
        />

        {query && (
          <button
            type="button"
            className="search-clear-btn search-clear-with-mic"
            onClick={() => {
              setQuery('');
              setVoiceMessage('');
              setOpen(true);
            }}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}

        <button
          type="button"
          className={`search-mic-btn ${listening ? 'is-listening' : ''}`}
          onClick={handleVoiceToggle}
          aria-label={listening ? 'Stop voice search' : 'Start voice search'}
          title={listening ? 'Stop listening' : 'Voice search'}
        >
          {listening ? <MicOff size={15} /> : <Mic size={15} />}
        </button>
      </form>

      {showDropdown && (
        <div className="search-suggestions" role="listbox" aria-label="Search suggestions">
          {voiceMessage && (
            <div className={`search-voice-banner ${listening ? 'is-listening' : ''}`}>
              <Mic size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{voiceMessage}</span>
            </div>
          )}

          {!trimmedQuery && searchHistory.length > 0 && (
            <>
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
            </>
          )}

          {trimmedQuery && (
            <>
              {matchingDepartments.length > 0 && (
                <div className="search-dept-pills">
                  <span className="search-dept-label">Departments:</span>
                  {matchingDepartments.map((dept) => (
                    <button
                      key={dept.id}
                      type="button"
                      className="search-dept-pill"
                      onClick={() => handleDeptClick(dept.slug)}
                    >
                      {dept.name}
                    </button>
                  ))}
                </div>
              )}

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
                <div style={{ padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: 10 }}>
                    {searchingApi
                      ? `Searching catalog for "${trimmedQuery}"...`
                      : `No matching products found for "${trimmedQuery}".`}
                  </div>
                  {!searchingApi && (
                    <div className="search-fallback-chips">
                      <span
                        style={{
                          fontSize: '0.74rem',
                          color: 'var(--text-muted)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <Sparkles size={12} /> Try:
                      </span>
                      {FALLBACK_SUGGESTIONS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          className="search-dept-pill"
                          onClick={() => handleHistoryClick(term)}
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
