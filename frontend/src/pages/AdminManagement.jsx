import { useEffect, useState } from "react";

import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { bookingService } from "../services/bookingService";
import { flightService } from "../services/flightService";
import { getApiError } from "../services/api";
import { hotelService } from "../services/hotelService";
import { listingService } from "../services/listingService";
import { paymentService } from "../services/paymentService";
import { userService } from "../services/userService";
import { money } from "../utils/format";


export function AdminListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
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

  useEffect(() => { load(); }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Admin</p>
      <h1>Manage listings</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="table-card">
          {listings.length ? listings.map((listing) => (
            <div className="table-row" key={listing.id}>
              <strong>{listing.title}</strong>
              <span>{listing.vendor?.business_name}</span>
              <span>{listing.location}</span>
              <StatusBadge status={listing.is_active ? "ACTIVE" : "INACTIVE"} />
            </div>
          )) : <EmptyState title="No listings" message="No vendor listings are available yet." />}
        </div>
      )}
    </section>
  );
}


export function AdminReports() {
  const [summary, setSummary] = useState({ food: [], rooms: [], flights: [], listings: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: food }, { data: rooms }, { data: flights }, { data: listings }] = await Promise.all([
        bookingService.list(),
        hotelService.roomBookings(),
        flightService.flightBookings(),
        listingService.list()
      ]);
      setSummary({ food, rooms, flights, listings });
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const allBookings = [...summary.food, ...summary.rooms, ...summary.flights];

  return (
    <section className="page-shell">
      <p className="eyebrow">Reports</p>
      <h1>Platform reports</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="metrics-grid">
          <article><span>Total bookings</span><strong>{allBookings.length}</strong></article>
          <article><span>Food bookings</span><strong>{summary.food.length}</strong></article>
          <article><span>Hotel bookings</span><strong>{summary.rooms.length}</strong></article>
          <article><span>Flight bookings</span><strong>{summary.flights.length}</strong></article>
          <article><span>Paid bookings</span><strong>{allBookings.filter((b) => b.payment_status === "PAID").length}</strong></article>
          <article><span>Average listing rating</span><strong>{(summary.listings.reduce((sum, item) => sum + Number(item.rating_avg || 0), 0) / (summary.listings.length || 1)).toFixed(1)}</strong></article>
        </div>
      )}
    </section>
  );
}


export function AdminBookingApprovals() {
  const [bookings, setBookings] = useState([]);
  const [roomBookings, setRoomBookings] = useState([]);
  const [flightBookings, setFlightBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: bookingData }, { data: roomData }, { data: flightData }] = await Promise.all([
        bookingService.list(),
        hotelService.roomBookings(),
        flightService.flightBookings()
      ]);
      setBookings(bookingData);
      setRoomBookings(roomData);
      setFlightBookings(flightData);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const updateFood = async (id, status) => {
    await bookingService.updateStatus(id, status);
    await load();
  };

  const updateRoom = async (id, status) => {
    await hotelService.updateRoomBookingStatus(id, status);
    await load();
  };

  const updateFlight = async (id, status) => {
    await flightService.updateFlightBookingStatus(id, status);
    await load();
  };

  const isPending = (booking) => String(booking.status || booking.booking_status || "").toUpperCase() === "PENDING";

  if (loading) return <section className="page-shell"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell"><ErrorState message={error} onRetry={load} /></section>;

  return (
    <section className="page-shell">
      <p className="eyebrow">Admin</p>
      <h1>Booking management</h1>

      <section className="table-card">
        <h2>Food bookings</h2>
        {bookings.length ? bookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.listing?.title || "Food booking"}</strong>
            <span>{booking.user?.email || "Tourist"}</span>
            <span>{booking.date} {booking.time}</span>
            <StatusBadge status={booking.status} />
            {isPending(booking) && (
              <>
                <button className="btn btn-light" onClick={() => updateFood(booking.id, "APPROVED")}>Approve</button>
                <button className="btn btn-danger" onClick={() => updateFood(booking.id, "REJECTED")}>Reject</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No food bookings" message="Food booking requests will appear here." />}
      </section>

      <section className="table-card">
        <h2>Hotel bookings</h2>
        {roomBookings.length ? roomBookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.room?.hotel_name} - {booking.room?.room_type}</strong>
            <span>{booking.user_email || "Tourist"}</span>
            <span>{booking.check_in} to {booking.check_out}</span>
            <StatusBadge status={booking.booking_status || booking.status} />
            {isPending(booking) && (
              <>
                <button className="btn btn-light" onClick={() => updateRoom(booking.id, "Approved")}>Approve</button>
                <button className="btn btn-danger" onClick={() => updateRoom(booking.id, "Rejected")}>Reject</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No hotel bookings" message="Hotel booking requests will appear here." />}
      </section>

      <section className="table-card">
        <h2>Flight bookings</h2>
        {flightBookings.length ? flightBookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.flight?.airline} {booking.flight?.flight_number}</strong>
            <span>{booking.user_email || "Tourist"}</span>
            <span>{booking.passengers} passenger(s)</span>
            <StatusBadge status={booking.booking_status || booking.status} />
            {isPending(booking) && (
              <>
                <button className="btn btn-light" onClick={() => updateFlight(booking.id, "Confirmed")}>Confirm</button>
                <button className="btn btn-danger" onClick={() => updateFlight(booking.id, "Cancelled")}>Cancel</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No flight bookings" message="Flight booking requests will appear here." />}
      </section>
    </section>
  );
}


export function AdminPaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await paymentService.history();
      setPayments(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Admin</p>
      <h1>Payment history</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="table-card">
          {payments.length ? payments.map((payment) => (
            <div className="table-row" key={payment.id}>
              <strong>{payment.user_email}</strong>
              <span>{payment.payment_reference}</span>
              <span>{payment.booking_id}</span>
              <span>{payment.booking_type}</span>
              <span>{money(payment.amount)}</span>
              <StatusBadge status={payment.status} />
              <span>{new Date(payment.created).toLocaleString()}</span>
            </div>
          )) : <EmptyState title="No payments" message="Successful demo payment records will appear here." />}
        </div>
      )}
    </section>
  );
}


export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await userService.list();
      setUsers(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <section className="page-shell narrow">
      <p className="eyebrow">Admin</p>
      <h1>Users management</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="table-card">
          {users.length ? users.map((user) => (
            <div className="table-row" key={user.id}>
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <span>{user.role}</span>
            </div>
          )) : <EmptyState title="No users" message="Registered users will appear here." />}
        </div>
      )}
    </section>
  );
}
