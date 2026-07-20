import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { listingService } from "../services/listingService";
import { getApiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { money } from "../utils/format";
import { EmptyState, ErrorState } from "../components/Skeleton";
import "./BookTable.css";


export default function BookTable() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const selectedListing = location.state?.listing;
  const [listings, setListings] = useState(selectedListing ? [selectedListing] : []);
  const [loading, setLoading] = useState(!selectedListing);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState({
    listing_id: selectedListing?.id || "",
    date: "",
    time: "",
    people_count: 2,
  });

  const loadListings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await listingService.list();
      setListings(data);
      if (!booking.listing_id && data[0]) {
        setBooking((current) => ({ ...current, listing_id: data[0].id }));
      }
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!selectedListing) loadListings();
  }, []);

  const handleChange = (event) => {
    setBooking({
      ...booking,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!booking.listing_id) {
      showToast("Select a food experience first.", "error");
      return;
    }

    navigate(`/payment/${booking.listing_id}`, {
      state: {
        bookingDetails: {
          date: booking.date,
          time: booking.time,
          people_count: Number(booking.people_count),
        },
      },
    });
  };

  const activeListing = listings.find((item) => String(item.id) === String(booking.listing_id));

  if (loading) return <section className="page-shell"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell"><ErrorState message={error} onRetry={loadListings} /></section>;

  return (
    <section className="page-shell booking-layout">
      <article className="booking-summary">
        <p className="eyebrow">Book Table</p>
        <h1>Reserve a local food experience</h1>
        {activeListing ? (
          <>
            <h2>{activeListing.title}</h2>
            <p>{activeListing.location}</p>
            <strong>{money(Number(activeListing.price || 0) * Number(booking.people_count || 1))}</strong>
          </>
        ) : (
          <EmptyState title="No food listings" message="Create or seed listings before taking bookings." />
        )}
      </article>

      <form className="panel-form" onSubmit={handleSubmit}>
        <h2>Reservation details</h2>

        <label>
          <span>Food experience</span>
          <select name="listing_id" value={booking.listing_id} onChange={handleChange} required>
            <option value="">Select listing</option>
            {listings.map((listing) => (
              <option key={listing.id} value={listing.id}>
                {listing.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Date</span>
          <input type="date" name="date" value={booking.date} onChange={handleChange} required />
        </label>

        <label>
          <span>Time</span>
          <input type="time" name="time" value={booking.time} onChange={handleChange} required />
        </label>

        <label>
          <span>Guests</span>
          <input type="number" min="1" name="people_count" value={booking.people_count} onChange={handleChange} required />
        </label>

        <button className="btn btn-primary" type="submit">
          Continue to payment
        </button>
      </form>
    </section>
  );
}
