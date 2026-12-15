import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Info,
  MessageSquare,
  Send,
  ShoppingBag,
  Trash2,
  X
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { useCompare } from '../context/CompareContext';
import { formatPrice, getStoredJSON, setStoredJSON } from '../utils/helpers';
import {
  getProductTitle,
  getSellingPrice,
  handleProductImageError
} from '../utils/productHelpers';
import { parseShoppingQuery } from '../utils/recommendationEngine';

const CHAT_STORAGE_KEY = 'nexora_assistant_chat_v1';

const INITIAL_MESSAGE = {
  id: 'welcome-msg',
  sender: 'assistant',
  text: 'Welcome to Nexora Collective! I am a rule-based demo shopping assistant. Ask me for product recommendations by category, brand, or budget — such as "Laptops under $1500" or "Kitchen appliances under $200".',
  products: [],
  followUps: ['Laptops under $1500', 'Kitchen appliances', 'Best deals under $100', 'Top rated skincare']
};

export default function ShoppingAssistant() {
  const { products, categories } = useCatalog();
  const { addToCart } = useCart();
  const { compareCount } = useCompare();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(() => {
    const saved = getStoredJSON(CHAT_STORAGE_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : [INITIAL_MESSAGE];
  });
  const [assistantContext, setAssistantContext] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    setStoredJSON(CHAT_STORAGE_KEY, messages.slice(-20));
  }, [messages]);

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const sendQuery = (rawText) => {
    const text = String(rawText || '').trim();
    if (!text) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text
    };

    const parsed = parseShoppingQuery(text, products, categories, assistantContext);
    setAssistantContext(parsed.contextUsed);

    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'assistant',
      text: parsed.replyText,
      products: parsed.matchedProducts || [],
      followUps: parsed.quickFollowUps || []
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleClearChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setAssistantContext(null);
    setStoredJSON(CHAT_STORAGE_KEY, [INITIAL_MESSAGE]);
  };

  const bottomOffset = compareCount > 0 ? 84 : 24;

  return (
    <>
      {!open && (
        <button
          type="button"
          className="assistant-fab"
          style={{ bottom: bottomOffset }}
          onClick={() => setOpen(true)}
          aria-label="Open Nexora Collective Demo Shopping Assistant"
        >
          <MessageSquare size={18} />
          <span>Shopping Assistant</span>
          <span className="assistant-fab-tag">Demo</span>
        </button>
      )}

      {open && (
        <aside
          className="assistant-panel"
          style={{ bottom: bottomOffset }}
          role="dialog"
          aria-label="Nexora Collective Demo Shopping Assistant"
        >
          <div className="assistant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="assistant-avatar">
                <Bot size={18} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <strong style={{ fontSize: '0.94rem', color: '#fff' }}>Nexora Collective</strong>
                  <span className="assistant-demo-pill">Rule-Based Demo</span>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>
                  Local catalog matcher · No external AI API
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="assistant-header-btn"
                onClick={handleClearChat}
                title="Clear conversation"
                aria-label="Clear chat history"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                className="assistant-header-btn"
                onClick={() => setOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="assistant-disclaimer">
            <Info size={13} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Demo intelligence: parses keywords, brands, categories, and price limits locally over
              our live catalog.
            </span>
          </div>

          <div className="assistant-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`assistant-msg ${msg.sender === 'user' ? 'is-user' : 'is-bot'}`}
              >
                <div className="assistant-bubble">{msg.text}</div>

                {Array.isArray(msg.products) && msg.products.length > 0 && (
                  <div className="assistant-products">
                    {msg.products.map((p) => {
                      const title = getProductTitle(p);
                      const price = getSellingPrice(p);
                      return (
                        <div key={p.id} className="assistant-product-card">
                          <Link
                            to={`/product/${p.id}`}
                            className="assistant-product-link"
                            onClick={() => setOpen(false)}
                          >
                            <img
                              src={p.thumbnail}
                              alt={title}
                              onError={handleProductImageError}
                            />
                            <div className="assistant-product-info">
                              <div className="assistant-product-title">{title}</div>
                              <div className="assistant-product-meta">
                                {p.brand} · <strong>{formatPrice(price)}</strong>
                              </div>
                            </div>
                          </Link>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            style={{ padding: '6px 10px' }}
                            disabled={(Number(p.stock) || 0) <= 0}
                            onClick={() => addToCart(p, 1)}
                            aria-label={`Add ${title} to cart`}
                            title="Add to Cart"
                          >
                            <ShoppingBag size={13} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {Array.isArray(msg.followUps) && msg.followUps.length > 0 && (
                  <div className="assistant-followups">
                    {msg.followUps.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="assistant-chip"
                        onClick={() => sendQuery(chip)}
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="assistant-input-bar" onSubmit={handleSubmit}>
            <input
              type="text"
              className="assistant-input"
              placeholder='Ask e.g. "Headphones under $400"...'
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Ask shopping assistant"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!input.trim()}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
