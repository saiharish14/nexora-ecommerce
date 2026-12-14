import { useMemo, useState } from 'react';
import { Info, MessageSquarePlus, Star, Trash2 } from 'lucide-react';
import { useReviews } from '../context/ReviewsContext';
import { useAuth } from '../context/AuthContext';
import RatingStars from './RatingStars';

export default function ProductReviews({ product }) {
  const { user } = useAuth();
  const { getProductDemoReviews, addDemoReview, deleteDemoReview } = useReviews();

  const localReviews = getProductDemoReviews(product.id);
  const sampleReviews = useMemo(
    () =>
      (product.reviews || []).map((rev, idx) => ({
        ...rev,
        id: `sample-${product.id}-${idx}`,
        isLocalDemo: false
      })),
    [product.id, product.reviews]
  );

  const allReviews = useMemo(
    () => [...localReviews, ...sampleReviews],
    [localReviews, sampleReviews]
  );

  const computedStats = useMemo(() => {
    const baseCount = Number(product.reviewCount) || sampleReviews.length;
    const baseAvg = Number(product.rating) || 4.5;
    const localSum = localReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
    const totalCount = baseCount + localReviews.length;
    const average =
      totalCount > 0 ? Number(((baseAvg * baseCount + localSum) / totalCount).toFixed(1)) : baseAvg;

    const buckets = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allReviews.forEach((r) => {
      const rounded = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
      buckets[rounded] += 1;
    });

    return {
      average,
      totalCount,
      buckets,
      listedCount: allReviews.length
    };
  }, [product.rating, product.reviewCount, sampleReviews.length, localReviews, allReviews]);

  const [reviewerName, setReviewerName] = useState(user?.fullName || '');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || reviewerName.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!comment.trim() || comment.trim().length < 8) {
      setFormError('Please share a short review comment (at least 8 characters).');
      return;
    }

    setFormError('');
    addDemoReview(product.id, {
      reviewerName,
      title: title || `${rating}-Star Demo Review`,
      rating,
      comment
    });
    setTitle('');
    setComment('');
    setRating(5);
  };

  return (
    <section className="reviews-section">
      <div className="reviews-grid">
        {/* Left: Summary & Submission Form */}
        <div className="reviews-left-col">
          <div className="review-summary-card">
            <div className="section-eyebrow">Ratings &amp; Reviews</div>
            <div className="review-score-row">
              <span className="review-big-score">{computedStats.average.toFixed(1)}</span>
              <div>
                <RatingStars rating={computedStats.average} size={18} />
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Based on {computedStats.totalCount} catalog &amp; demo ratings
                </div>
              </div>
            </div>

            <div className="rating-bars">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = computedStats.buckets[star];
                const pct =
                  computedStats.listedCount > 0
                    ? Math.round((count / computedStats.listedCount) * 100)
                    : 0;
                return (
                  <div key={star} className="rating-bar-row">
                    <span className="rating-bar-label">{star}★</span>
                    <div className="rating-bar-track">
                      <div className="rating-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="rating-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="review-form-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <MessageSquarePlus size={18} color="var(--color-primary)" />
              <h3 style={{ fontSize: '1.1rem' }}>Write a Demo Review</h3>
            </div>

            <div className="review-demo-notice">
              <Info size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Demo reviews are saved locally in your browser via LocalStorage and are not verified
                customer purchases.
              </span>
            </div>

            {formError && (
              <div
                style={{
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--danger-soft)',
                  color: 'var(--danger)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  marginBottom: 12
                }}
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="review-rating">
                  Your Rating
                </label>
                <div className="star-picker" id="review-rating" role="radiogroup" aria-label="Select rating">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`star-picker-btn ${num <= rating ? 'is-active' : ''}`}
                      onClick={() => setRating(num)}
                      aria-label={`${num} star${num > 1 ? 's' : ''}`}
                    >
                      <Star
                        size={20}
                        fill={num <= rating ? '#C49A45' : 'transparent'}
                        color={num <= rating ? '#C49A45' : '#D9D9D9'}
                      />
                    </button>
                  ))}
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, marginLeft: 6 }}>
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="review-name">
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="review-title">
                  Review Headline (Optional)
                </label>
                <input
                  id="review-title"
                  type="text"
                  className="form-input"
                  placeholder="Summarize your impression"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="review-comment">
                  Review Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  className="form-textarea"
                  placeholder="Share thoughts on build quality, fit, or value..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Submit Demo Review
              </button>
            </form>
          </div>
        </div>

        {/* Right: Review List */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h2 style={{ fontSize: '1.25rem' }}>
              Customer &amp; Demo Reviews ({allReviews.length})
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {allReviews.length > 0 ? (
              allReviews.map((rev) => (
                <article key={rev.id} className="review-item-card">
                  <div className="review-item-head">
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.94rem' }}>{rev.reviewerName}</strong>
                        <span className={`badge ${rev.isLocalDemo ? 'badge-accent' : 'badge-soft-neutral'}`}>
                          {rev.isLocalDemo ? 'Demo Review (Saved Locally)' : 'Sample Catalog Review'}
                        </span>
                      </div>
                      {rev.date && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {new Date(rev.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <RatingStars rating={rev.rating} size={13} />
                      {rev.isLocalDemo && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => deleteDemoReview(product.id, rev.id)}
                          aria-label="Delete demo review"
                          title="Delete local demo review"
                          style={{ padding: '4px 6px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  {rev.title && (
                    <div style={{ fontWeight: 700, fontSize: '0.92rem', marginTop: 8 }}>
                      {rev.title}
                    </div>
                  )}
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: 6 }}>
                    {rev.comment}
                  </p>
                </article>
              ))
            ) : (
              <div className="empty-state" style={{ padding: 36 }}>
                <h3>No written reviews yet</h3>
                <p style={{ marginBottom: 0 }}>
                  Be the first to add a local demo review using the form.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
