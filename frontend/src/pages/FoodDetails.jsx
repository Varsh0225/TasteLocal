import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GoogleMapPanel from "../components/GoogleMapPanel";
import StatusBadge from "../components/StatusBadge";
import { listingService } from "../services/listingService";
import { reviewService } from "../services/reviewService";
import { integrationService } from "../services/integrationService";
import { listingImage, money } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../services/api";
import { ErrorState, EmptyState } from "../components/Skeleton";

export default function FoodDetails() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [nearby, setNearby] = useState(null);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const { isAuthenticated, role } = useAuth();
  const { addFavorite } = useFavorites();
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    setError("");
    setNearby(null);
    setNearbyLoading(false);
    try {
      const [{ data: listingData }, { data: reviewData }] = await Promise.all([listingService.detail(id), reviewService.listForListing(id)]);
      setListing(listingData);
      setReviews(reviewData);
      if (listingData.latitude && listingData.longitude) {
        setNearbyLoading(true);
        integrationService.nearby(listingData.latitude, listingData.longitude)
          .then(({ data: nearbyData }) => setNearby(nearbyData))
          .catch(() => setNearby({ external_error: "Nearby places are temporarily unavailable." }))
          .finally(() => setNearbyLoading(false));
      }
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const submitReview = async (event) => {
    event.preventDefault();
    setSubmittingReview(true);
    try {
      await reviewService.create({ listing_id: Number(id), rating: Number(reviewForm.rating), comment: reviewForm.comment });
      const [{ data: freshListing }, { data: freshReviews }] = await Promise.all([listingService.detail(id), reviewService.listForListing(id)]);
      setListing(freshListing);
      setReviews(freshReviews);
      setReviewForm({ rating: 5, comment: "" });
      showToast("Review published.");
    } catch (error) {
      showToast(getApiError(error), "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("tl_cart") || "[]");
    const exists = cart.some((item) => item.id === listing.id);
    const nextCart = exists ? cart : [...cart, { id: listing.id, title: listing.title, price: listing.price, image: listing.images?.[0] || "" }];
    localStorage.setItem("tl_cart", JSON.stringify(nextCart));
    showToast(exists ? "Product is already in cart." : "Product added to cart.");
  };

  if (loading) return <section className="page-shell"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell"><ErrorState message={error} onRetry={load} /></section>;
  if (!listing) return <section className="page-shell"><EmptyState title="Listing unavailable" message="This food experience could not be found." /></section>;

  return (
    <section className="page-shell">
      <div className="details-hero">
        <img src={listingImage(listing)} alt={listing.title} />
        <div>
          <p className="eyebrow">{listing.category?.name}</p>
          <h1>{listing.title}</h1>
          <p>{listing.description}</p>
          <div className="stats-row">
            <strong>{money(listing.price)}</strong>
            <span>{Number(listing.rating_avg || 0).toFixed(1)} average rating</span>
            <StatusBadge status={listing.is_active ? "ACTIVE" : "INACTIVE"} />
          </div>
          <div className="button-row">
            {isAuthenticated && role === "TOURIST" && <Link className="btn btn-primary" to={`/booking/${listing.id}`}>Book experience</Link>}
            {isAuthenticated && role === "TOURIST" && <Link className="btn btn-secondary" to={`/payment/${listing.id}`}>Buy now</Link>}
            {isAuthenticated && role === "TOURIST" && <button className="btn btn-light" type="button" onClick={addToCart}>Add cart</button>}
            {isAuthenticated && role === "TOURIST" && <button className="btn btn-secondary" onClick={() => addFavorite(listing.id)}>Save favorite</button>}
          </div>
        </div>
      </div>
      <GoogleMapPanel listing={listing} />
      {nearbyLoading && <div className="integration-status">Loading nearby places...</div>}
      {nearby?.external_error && <div className="integration-status">{nearby.external_error}</div>}
      {nearby?.listings?.length || nearby?.places?.length ? (
        <section className="section compact">
          <h2>Nearby food places</h2>
          <div className="nearby-list">
            {nearby.listings?.slice(0, 4).map((item) => <Link key={item.id} to={`/food/${item.id}`}>{item.title}</Link>)}
            {nearby.places?.slice(0, 6).map((place) => <span key={place.place_id || place.name}>{place.name}</span>)}
          </div>
        </section>
      ) : null}
      <section className="reviews-layout">
        <div>
          <h2>Reviews</h2>
          {reviews.length ? reviews.map((review) => (
            <article className="review" key={review.id}>
              <strong>{review.user_name}</strong>
              <span>{review.rating} stars</span>
              <p>{review.comment}</p>
            </article>
          )) : <p>No reviews yet.</p>}
        </div>
        {isAuthenticated && role === "TOURIST" && (
          <form className="panel-form" onSubmit={submitReview}>
            <h2>Write a review</h2>
            <label><span>Rating</span><input type="number" min="1" max="5" value={reviewForm.rating} onChange={(event) => setReviewForm({ ...reviewForm, rating: event.target.value })} /></label>
            <label><span>Comment</span><textarea value={reviewForm.comment} onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })} /></label>
            <button className="btn btn-primary" type="submit" disabled={submittingReview}>{submittingReview ? "Publishing..." : "Publish review"}</button>
          </form>
        )}
      </section>
    </section>
  );
}
