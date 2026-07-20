import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listingService } from "../services/listingService";
import { getApiError } from "../services/api";
import { EmptyState, ErrorState } from "../components/Skeleton";

export default function MapView() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const first = listings.find((listing) => listing.latitude && listing.longitude);
  const query = first ? `${first.latitude},${first.longitude}` : "Singapore food";

  const loadListings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await listingService.list();
      setListings(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Map view</p>
      <h1>Explore TasteLocal by location</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={loadListings} /> : listings.length ? <div className="map-page">
        <iframe title="TasteLocal map" src={`https://www.google.com/maps?q=${query}&output=embed`} />
        <aside>
          {listings.map((listing) => <Link key={listing.id} to={`/food/${listing.id}`}>{listing.title}<span>{listing.location}</span></Link>)}
        </aside>
      </div> : <EmptyState title="No mapped listings" message="Listings with locations will appear on the map." />}
    </section>
  );
}
