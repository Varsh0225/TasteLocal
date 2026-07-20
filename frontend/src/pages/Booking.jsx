import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { listingService } from "../services/listingService";
import { useBookings } from "../context/BookingContext";
import { listingImage, money } from "../utils/format";
import { getApiError } from "../services/api";
import { ErrorState } from "../components/Skeleton";

export default function Booking() {
  const { listingId } = useParams();
  const [listing, setListing] = useState(null);
  const [form, setForm] = useState({ date: "", time: "", people_count: 2 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { createBooking } = useBookings();
  const navigate = useNavigate();

  const loadListing = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await listingService.detail(listingId);
      setListing(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadListing();
  }, [listingId]);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await createBooking({ ...form, listing_id: Number(listingId), people_count: Number(form.people_count) });
      navigate(`/payment/${listingId}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <section className="page-shell"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell"><ErrorState message={error} onRetry={loadListing} /></section>;

  return (
    <section className="page-shell booking-layout">
      {listing && (
        <article className="booking-summary">
          <img src={listingImage(listing)} alt={listing.title} />
          <h1>{listing.title}</h1>
          <p>{listing.location}</p>
          <strong>{money(listing.price)}</strong>
        </article>
      )}
      <form className="panel-form" onSubmit={submit}>
        <p className="eyebrow">Booking request</p>
        <h2>Select your visit details</h2>
        <label><span>Date</span><input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required /></label>
        <label><span>Time</span><input type="time" value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })} required /></label>
        <label><span>People</span><input type="number" min="1" value={form.people_count} onChange={(event) => setForm({ ...form, people_count: event.target.value })} required /></label>
        <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit booking"}</button>
      </form>
    </section>
  );
}

