export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid cards-grid">
      {Array.from({ length: count }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div />
          <span />
          <strong />
          <p />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ title, message, action }) {
  return (
    <section className="empty-state">
      <h2>{title}</h2>
      <p>{message}</p>
      {action}
    </section>
  );
}

export function ErrorState({ title = "Something went wrong", message, onRetry }) {
  return (
    <section className="empty-state error-state">
      <h2>{title}</h2>
      <p>{message || "We could not load this section. Please try again."}</p>
      {onRetry && <button className="btn btn-primary" type="button" onClick={onRetry}>Retry</button>}
    </section>
  );
}
