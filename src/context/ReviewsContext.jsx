import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const ReviewsContext = createContext(null);
const REVIEWS_KEY = 'nexora_reviews_v1';

export function ReviewsProvider({ children }) {
  const [reviewsByProduct, setReviewsByProduct] = useState(() => getStoredJSON(REVIEWS_KEY, {}));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(REVIEWS_KEY, reviewsByProduct);
  }, [reviewsByProduct]);

  const getProductDemoReviews = useCallback(
    (productId) => {
      const list = reviewsByProduct[String(productId)];
      return Array.isArray(list) ? list : [];
    },
    [reviewsByProduct]
  );

  const addDemoReview = useCallback(
    (productId, { reviewerName, title, rating, comment }) => {
      const key = String(productId);
      const newReview = {
        id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        reviewerName: reviewerName.trim(),
        title: title.trim(),
        rating: Math.min(5, Math.max(1, Number(rating) || 5)),
        comment: comment.trim(),
        date: new Date().toISOString(),
        isLocalDemo: true
      };

      setReviewsByProduct((prev) => {
        const existing = Array.isArray(prev[key]) ? prev[key] : [];
        return {
          ...prev,
          [key]: [newReview, ...existing]
        };
      });

      showToast('Your demo review was saved locally.', 'success');
      return newReview;
    },
    [showToast]
  );

  const deleteDemoReview = useCallback(
    (productId, reviewId) => {
      const key = String(productId);
      setReviewsByProduct((prev) => {
        const existing = Array.isArray(prev[key]) ? prev[key] : [];
        return {
          ...prev,
          [key]: existing.filter((r) => r.id !== reviewId)
        };
      });
      showToast('Demo review removed.', 'info');
    },
    [showToast]
  );

  return (
    <ReviewsContext.Provider
      value={{
        reviewsByProduct,
        getProductDemoReviews,
        addDemoReview,
        deleteDemoReview
      }}
    >
      {children}
    </ReviewsContext.Provider>
  );
}

export function useReviews() {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error('useReviews must be used within ReviewsProvider');
  return ctx;
}
