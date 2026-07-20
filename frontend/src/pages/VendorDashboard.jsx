import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { listingService } from "../services/listingService";
import { bookingService } from "../services/bookingService";
import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { getApiError } from "../services/api";
import { money } from "../utils/format";

export default function VendorDashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: listingData }, { data: bookingData }] = await Promise.all([listingService.list(), bookingService.list()]);
      setListings(listingData);
      setBookings(bookingData);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const pending = bookings.filter((booking) => booking.status === "PENDING").length;
  const revenue = bookings
    .filter((booking) => booking.status === "APPROVED")
    .reduce((sum, booking) => sum + Number(booking.listing?.price || 0) * Number(booking.people_count || 1), 0);

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div><p className="eyebrow">Vendor dashboard</p><h1>Manage your food experiences</h1></div>
        <Link className="btn btn-primary" to="/vendor/listings/new">Add listing</Link>
      </div>
      {error && <ErrorState message={error} onRetry={load} />}
      {loading && <div className="detail-loading" />}
      {!loading && !error && (
      <>
      <div className="metrics-grid">
        <article><span>Listings</span><strong>{listings.length}</strong></article>
        <article><span>Bookings</span><strong>{bookings.length}</strong></article>
        <article><span>Pending</span><strong>{pending}</strong></article>
        <article><span>Revenue</span><strong>{money(revenue)}</strong></article>
      </div>
      <div className="admin-links">
        <Link to="/vendor/listings/new">Listings</Link>
        <Link to="/vendor/bookings">Booking requests</Link>
        <Link to="/vendor/reviews">Reviews</Link>
        <Link to="/vendor/profile">Profile</Link>
      </div>
      <div className="dashboard-grid">
        <section className="table-card">
          <h2>Recent bookings</h2>
          {bookings.length ? bookings.slice(0, 5).map((booking) => <div className="table-row compact-row" key={booking.id}><strong>{booking.listing?.title}</strong><span>{booking.date}</span><StatusBadge status={booking.status} /></div>) : <EmptyState title="No bookings yet" message="Booking requests will appear here." />}
        </section>
        <section className="table-card">
          <h2>Listings</h2>
          {listings.length ? listings.slice(0, 5).map((listing) => <div className="table-row compact-row" key={listing.id}><strong>{listing.title}</strong><span>{listing.location}</span><Link to={`/vendor/listings/${listing.id}/edit`}>Edit</Link></div>) : <EmptyState title="No listings yet" message="Create your first food experience to start accepting bookings." />}
        </section>
      </div>
      </>
      )}
    </section>
  );
}
