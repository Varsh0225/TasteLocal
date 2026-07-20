import { useEffect, useState } from "react";

import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { useBookings } from "../context/BookingContext";
import { getApiError } from "../services/api";
import { flightService } from "../services/flightService";
import { hotelService } from "../services/hotelService";


export default function VendorBookings() {
  const { bookings, loading, loadBookings, updateStatus } = useBookings();
  const [roomBookings, setRoomBookings] = useState([]);
  const [flightBookings, setFlightBookings] = useState([]);
  const [travelLoading, setTravelLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTravelBookings = async () => {
    setTravelLoading(true);
    setError("");
    try {
      const [{ data: rooms }, { data: flights }] = await Promise.all([
        hotelService.roomBookings(),
        flightService.flightBookings()
      ]);
      setRoomBookings(rooms);
      setFlightBookings(flights);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setTravelLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    loadTravelBookings();
  }, []);

  const handleFoodStatus = async (id, status) => {
    await updateStatus(id, status);
    await loadBookings();
  };

  const handleRoomStatus = async (id, status) => {
    await hotelService.updateRoomBookingStatus(id, status);
    await loadTravelBookings();
  };

  const handleFlightStatus = async (id, status) => {
    await flightService.updateFlightBookingStatus(id, status);
    await loadTravelBookings();
  };

  const isLoading = loading || travelLoading;

  return (
    <section className="page-shell">
      <p className="eyebrow">Vendor bookings</p>
      <h1>Manage booking requests</h1>
      {error && <ErrorState message={error} onRetry={loadTravelBookings} />}

      <section className="table-card">
        <h2>Food bookings</h2>
        {isLoading ? <p>Loading booking requests...</p> : bookings.length ? bookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.listing?.title || "Food Experience"}</strong>
            <span>{booking.user?.email || "Tourist"}</span>
            <span>{booking.date} {booking.time}</span>
            <StatusBadge status={booking.status} />
            {booking.status === "PENDING" && (
              <>
                <button className="btn btn-light" onClick={() => handleFoodStatus(booking.id, "APPROVED")}>Approve</button>
                <button className="btn btn-danger" onClick={() => handleFoodStatus(booking.id, "REJECTED")}>Reject</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No food bookings" message="Food experience bookings will appear here." />}
      </section>

      <section className="table-card">
        <h2>Hotel bookings</h2>
        {isLoading ? <p>Loading hotel bookings...</p> : roomBookings.length ? roomBookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.room?.hotel_name} - {booking.room?.room_type}</strong>
            <span>{booking.user_email || "Tourist"}</span>
            <span>{booking.check_in} to {booking.check_out}</span>
            <StatusBadge status={booking.booking_status || booking.status} />
            {["Pending", "PENDING"].includes(booking.status) && (
              <>
                <button className="btn btn-light" onClick={() => handleRoomStatus(booking.id, "Approved")}>Approve</button>
                <button className="btn btn-danger" onClick={() => handleRoomStatus(booking.id, "Rejected")}>Reject</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No hotel bookings" message="Hotel bookings will appear here." />}
      </section>

      <section className="table-card">
        <h2>Flight bookings</h2>
        {isLoading ? <p>Loading flight bookings...</p> : flightBookings.length ? flightBookings.map((booking) => (
          <div className="table-row actions-row" key={booking.id}>
            <strong>{booking.flight?.airline} {booking.flight?.flight_number}</strong>
            <span>{booking.user_email || "Tourist"}</span>
            <span>{booking.passengers} passenger(s)</span>
            <StatusBadge status={booking.booking_status || booking.status} />
            {["Pending", "PENDING"].includes(booking.status) && (
              <>
                <button className="btn btn-light" onClick={() => handleFlightStatus(booking.id, "Confirmed")}>Confirm</button>
                <button className="btn btn-danger" onClick={() => handleFlightStatus(booking.id, "Cancelled")}>Cancel</button>
              </>
            )}
          </div>
        )) : <EmptyState title="No flight bookings" message="Flight bookings will appear here." />}
      </section>
    </section>
  );
}
