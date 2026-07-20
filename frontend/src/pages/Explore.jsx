import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import SearchFilters from "../components/SearchFilters";
import AIRecommendationPanel from "../components/AIRecommendationPanel";
import FoodAssistant from "../components/FoodAssistant";
import InteractiveMapDashboard from "../components/InteractiveMapDashboard";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/Skeleton";
import { listingService } from "../services/listingService";
import { getApiError } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";

export default function Explore() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ search: "", category: "", ordering: "-rating_avg" });
  const { isAuthenticated, role } = useAuth();
  const { favorites, loadFavorites, toggleFavorite } = useFavorites();
  const { showToast } = useToast();

  const loadListings = async () => {
    setLoading(true);
    const params = {
      search: filters.search || undefined,
      category: filters.category || undefined,
      ordering: filters.ordering || undefined
    };
    try {
      setError("");
      const { data } = await listingService.list(params);
      setListings(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    listingService.categories().then(({ data }) => setCategories(data)).catch(() => setCategories([]));
    loadListings();
  }, []);

  useEffect(() => {
    if (isAuthenticated && role === "TOURIST") loadFavorites();
  }, [isAuthenticated, role]);

  const onSubmit = (event) => {
    event.preventDefault();
    loadListings();
  };

  const addToCart = (listing) => {
    const cart = JSON.parse(localStorage.getItem("tl_cart") || "[]");
    const exists = cart.some((item) => item.id === listing.id);
    const nextCart = exists ? cart : [...cart, { id: listing.id, title: listing.title, price: listing.price, image: listing.images?.[0] || "" }];
    localStorage.setItem("tl_cart", JSON.stringify(nextCart));
    showToast(exists ? "Product is already in cart." : "Product added to cart.");
  };

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Explore food</p>
          <h1>Find your next local stop</h1>
        </div>
      </div>
      <SearchFilters filters={filters} categories={categories} onChange={setFilters} onSubmit={onSubmit} />
      {isAuthenticated && role === "TOURIST" && <AIRecommendationPanel categories={categories} listings={listings} />}
      {isAuthenticated && role === "TOURIST" && <FoodAssistant />}
      {loading ? (
        <SkeletonGrid />
      ) : error ? (
        <ErrorState message={error} onRetry={loadListings} />
      ) : listings.length ? (
        <>
          <InteractiveMapDashboard listings={listings} />
          <div className="grid cards-grid explore-cards">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                action={isAuthenticated && role === "TOURIST" ? (
                  <div className="card-actions">
                    <Link className="btn btn-primary" to={`/booking/${listing.id}`}>Book experience</Link>
                    <button className="btn btn-light" type="button" onClick={() => addToCart(listing)}>Add to cart</button>
                    <button className="heart-button" type="button" aria-label="Toggle favourite" aria-pressed={favorites.some((item) => item.listing?.id === listing.id)} onClick={() => toggleFavorite(listing.id)}>
                      {favorites.some((item) => item.listing?.id === listing.id) ? "♥" : "♡"}
                    </button>
                  </div>
                ) : null}
              />
            ))}
          </div>
        </>
      ) : (
        <EmptyState title="No listings found" message="Try a different search, category, or sort order." />
      )}
    </section>
  );
}
