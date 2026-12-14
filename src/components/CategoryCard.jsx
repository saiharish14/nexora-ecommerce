import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { handleProductImageError } from '../utils/productHelpers';

export default function CategoryCard({ category, productCount }) {
  return (
    <Link to={`/category/${category.slug}`} className="category-card">
      <div className="category-img-wrap">
        <img
          src={category.image}
          alt={category.name}
          loading="lazy"
          onError={handleProductImageError}
        />
        {typeof productCount === 'number' && productCount > 0 && (
          <span className="category-count-pill">{productCount} items</span>
        )}
      </div>
      <div className="category-info">
        <div>
          <div className="category-name">{category.name}</div>
          <div className="category-count">{category.tagline}</div>
        </div>
        <span className="category-arrow" aria-hidden="true">
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}
