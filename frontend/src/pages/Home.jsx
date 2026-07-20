import { Link } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { listingService } from "../services/listingService";
import ListingCard from "../components/ListingCard";
import { EmptyState, ErrorState, SkeletonGrid } from "../components/Skeleton";
import { getApiError } from "../services/api";



const FEATURED_LISTING_PARAMS = { ordering: "-rating_avg", is_active: true };

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  const requestInFlight = useRef(false);
  const abortController = useRef(null);
  const listingsRef = useRef([]);

  const loadFeatured = useCallback((showLoading = true) => {
    if (requestInFlight.current) return Promise.resolve();
    requestInFlight.current = true;
    abortController.current?.abort();
    abortController.current = new AbortController();
    if (showLoading) setLoading(true);
    listingService
      .list(FEATURED_LISTING_PARAMS, { signal: abortController.current.signal })
      .then(({ data }) => {
        if (!mounted.current) return;
        const featuredListings = Array.isArray(data) ? data : data?.results || [];
        const visibleListings = featuredListings.slice(0, 3);
        listingsRef.current = visibleListings;
        setListings(visibleListings);
        setError("");
      })
      .catch((loadError) => {
        if (
          mounted.current &&
          (showLoading || !listingsRef.current.length) &&
          loadError.name !== "CanceledError" &&
          loadError.code !== "ERR_CANCELED"
        ) {
          setError(getApiError(loadError));
        }
      })
      .finally(() => {
        requestInFlight.current = false;
        if (mounted.current && showLoading) setLoading(false);
      });
  }, []);

  useEffect(() => {
    mounted.current = true;
    loadFeatured();
    const refreshInterval = window.setInterval(() => loadFeatured(false), 7500);
    return () => {
      mounted.current = false;
      window.clearInterval(refreshInterval);
      abortController.current?.abort();
    };
  }, [loadFeatured]);

  return (
    <>
      <section className="hero">
        <motion.div className="hero-content" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, ease: "easeOut" }}>
          <p className="eyebrow">Singapore’s local taste, beautifully planned</p>
          <h1>Travel through flavour.</h1>
          <p>Discover hawker classics, neighbourhood cafes, guided tastings, and memorable local experiences—then build the trip around them.</p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/explore">Explore food</Link>
            <Link className="btn btn-secondary" to="/about">How it works</Link>
            

          </div>
        </motion.div>
      </section>
      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">Featured experiences</p>
          <h2>Start with what locals actually love</h2>
          <Link to="/explore">View all listings</Link>
        </div>
        {loading ? <SkeletonGrid count={3} /> : error ? <ErrorState message={error} onRetry={() => loadFeatured()} /> : listings.length ? <div className="grid cards-grid">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div> : <EmptyState title="No featured listings yet" message="Check back once vendors publish food experiences." />}
      </section>
      <section className="split-band">
        <div>
          <p className="eyebrow">For travelers</p>
          <h2>Plan around taste, time, and neighborhood flow</h2>
          <p>Build a personal itinerary, save favorites, book vendor experiences, and keep your food route flexible.</p>
        </div>
        <div>
          <p className="eyebrow">For vendors</p>
          <h2>Turn local expertise into bookable experiences</h2>
          <p>Manage listings, approve bookings, review ratings, and understand demand from one focused dashboard.</p>
        </div>
      </section>
    </>
  );
}
