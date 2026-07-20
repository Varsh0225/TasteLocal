import { useEffect, useState } from "react";

import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { getApiError } from "../services/api";
import { paymentService } from "../services/paymentService";
import { money } from "../utils/format";


export default function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await paymentService.bookingHistory();
      setBookings(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Bookings</p>
      <h1>Your booking history</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={loadBookings} /> : (
        <div className="table-card">
          {bookings.length ? bookings.map((booking) => (
            <div className="table-row" key={booking.id}>
              <strong>{booking.title}</strong>
              <span>{booking.booking_id}</span>
              <span>{booking.payment_reference || "Not paid"}</span>
              <span>{money(booking.amount)}</span>
              <span>{booking.booking_type}</span>
              <StatusBadge status={booking.booking_status || booking.status} />
            </div>
          )) : (
            <EmptyState title="No bookings yet" message="Book a food experience, hotel, or flight to see it here." />
          )}
        </div>
      )}
    </section>
  );
}
