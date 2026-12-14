import { Star } from 'lucide-react';

export default function RatingStars({ rating = 4.5, count = null, size = 14 }) {
  const rounded = Math.round(rating);

  return (
    <div className="product-rating-row" aria-label={`Rated ${rating} out of 5`}>
      <span className="rating-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            fill={star <= rounded ? '#f59e0b' : 'transparent'}
            color={star <= rounded ? '#f59e0b' : '#d1d5db'}
          />
        ))}
      </span>
      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{rating.toFixed(1)}</span>
      {count !== null && <span style={{ color: 'var(--text-muted)' }}>({count})</span>}
    </div>
  );
}
