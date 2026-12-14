export default function SkeletonCard() {
  return (
    <div className="product-card" aria-hidden="true">
      <div className="skeleton" style={{ aspectRatio: '1 / 1.05', borderRadius: 0 }} />
      <div className="product-body" style={{ gap: 10 }}>
        <div className="skeleton" style={{ height: 12, width: '42%' }} />
        <div className="skeleton" style={{ height: 18, width: '88%' }} />
        <div className="skeleton" style={{ height: 14, width: '55%' }} />
        <div className="skeleton" style={{ height: 20, width: '40%', marginTop: 6 }} />
        <div className="skeleton" style={{ height: 36, width: '100%', marginTop: 6 }} />
      </div>
    </div>
  );
}
