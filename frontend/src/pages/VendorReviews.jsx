import { useEffect, useState } from "react";
import { listingService } from "../services/listingService";
import { reviewService } from "../services/reviewService";
import { getApiError } from "../services/api";
import { EmptyState, ErrorState } from "../components/Skeleton";

export default function VendorReviews() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await listingService.list();
      const reviewRows = await Promise.all(data.map(async (listing) => {
        const { data: reviews } = await reviewService.listForListing(listing.id);
        return { listing, reviews };
      }));
      setRows(reviewRows);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Reviews</p>
      <h1>Ratings across your listings</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : rows.length ? <div className="dashboard-grid">
        {rows.map(({ listing, reviews }) => (
          <article className="table-card" key={listing.id}>
            <h2>{listing.title}</h2>
            <p>{Number(listing.rating_avg || 0).toFixed(1)} average rating</p>
            {reviews.length ? reviews.map((review) => <div className="review" key={review.id}><strong>{review.user_name}</strong><span>{review.rating} stars</span><p>{review.comment}</p></div>) : <p>No reviews yet.</p>}
          </article>
        ))}
      </div> : <EmptyState title="No listing reviews yet" message="Reviews will appear after tourists rate your experiences." />}
    </section>
  );
}
