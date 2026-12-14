import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, GitCompareArrows, Trash2, X } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { getProductTitle, handleProductImageError } from '../utils/productHelpers';

export default function CompareBar() {
  const { compareItems, compareCount, maxCompare, removeFromCompare, clearCompare } = useCompare();
  const { pathname } = useLocation();

  if (compareCount === 0 || pathname === '/compare') return null;

  return (
    <div className="compare-float-bar" role="region" aria-label="Product comparison tray">
      <div className="container compare-float-inner">
        <div className="compare-float-meta">
          <div className="compare-float-icon">
            <GitCompareArrows size={18} />
          </div>
          <div>
            <strong>Compare Products</strong>
            <span>
              {compareCount} of {maxCompare} selected
            </span>
          </div>
        </div>

        <div className="compare-float-thumbs">
          {compareItems.map((item) => {
            const title = getProductTitle(item);
            return (
              <div key={item.id} className="compare-thumb-pill" title={title}>
                <img
                  src={item.thumbnail}
                  alt={title}
                  onError={handleProductImageError}
                />
                <span className="compare-thumb-name">{title}</span>
                <button
                  type="button"
                  className="compare-thumb-remove"
                  onClick={() => removeFromCompare(item.id)}
                  aria-label={`Remove ${title} from comparison`}
                >
                  <X size={13} />
                </button>
              </div>
            );
          })}
        </div>

        <div className="compare-float-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearCompare}>
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
          <Link to="/compare" className="btn btn-primary btn-sm">
            <span>Compare Now</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
