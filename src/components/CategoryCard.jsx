import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function CategoryCard({ category }) {
  return (
    <Link
      to={`/products?category=${encodeURIComponent(category.slug)}`}
      className="category-card"
    >
      <div className="category-img-wrap">
        <img src={category.image} alt={category.name} loading="lazy" />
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
