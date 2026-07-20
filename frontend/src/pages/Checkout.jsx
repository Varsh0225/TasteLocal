import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ErrorState, EmptyState } from "../components/Skeleton";
import { itineraryService } from "../services/itineraryService";
import { getApiError } from "../services/api";
import { money } from "../utils/format";

const asList = (value) => (Array.isArray(value) ? value : []);
const priceOf = (item) => Number(item?.price || item?.ticket_price || 0);

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [itinerary, setItinerary] = useState(location.state?.itinerary || null);
  const [loading, setLoading] = useState(!location.state?.itinerary);
  const [error, setError] = useState("");

  const loadItinerary = async () => {
    const id = location.state?.itinerary?.id || localStorage.getItem("checkoutItineraryId");
    if (!id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data } = await itineraryService.detail(id);
      setItinerary(data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadItinerary(); }, []);

  const foods = asList(itinerary?.listings);
  const flights = asList(itinerary?.flights);
  const rooms = asList(itinerary?.rooms);
  const foodTotal = foods.reduce((sum, item) => sum + priceOf(item), 0);
  const flightTotal = flights.reduce((sum, item) => sum + priceOf(item), 0);
  const hotelTotal = rooms.reduce((sum, item) => sum + priceOf(item), 0);
  const total = Number(itinerary?.total_cost ?? foodTotal + flightTotal + hotelTotal);
  const tripDuration = useMemo(() => {
    const dates = flights.map((flight) => new Date(flight.departure)).filter((date) => !Number.isNaN(date.valueOf()));
    if (!dates.length) return "Not scheduled";
    const first = new Date(Math.min(...dates));
    const last = new Date(Math.max(...dates));
    return `${Math.max(1, Math.ceil((last - first) / 86400000) + 1)} day(s)`;
  }, [flights]);

  if (loading) return <section className="page-shell"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell"><ErrorState message={error} onRetry={loadItinerary} /></section>;
  if (!itinerary || (!foods.length && !flights.length && !rooms.length)) {
    return <section className="page-shell"><EmptyState title="No trip selected" message="Save an itinerary with at least one item before checkout." action={<button className="btn btn-primary" onClick={() => navigate("/itinerary")}>Build itinerary</button>} /></section>;
  }

  return (
    <section className="page-shell checkout-page">
      <p className="eyebrow">Checkout</p>
      <h1>{itinerary.title || "Confirm your trip"}</h1>
      <div className="checkout-layout">
        <div className="items-section">
          {foods.length > 0 && <section className="table-card"><h2>Food experiences</h2>{foods.map((food) => <div className="table-row" key={food.id}><strong>{food.title}</strong><span>{food.location}</span><span>{money(priceOf(food))}</span></div>)}</section>}
          {rooms.length > 0 && <section className="table-card"><h2>Hotel rooms</h2>{rooms.map((room) => <div className="table-row" key={room.id}><strong>{room.hotel_name}</strong><span>{room.room_type}</span><span>{money(priceOf(room))} / night</span></div>)}</section>}
          {flights.length > 0 && <section className="table-card"><h2>Flights</h2>{flights.map((flight) => <div className="table-row" key={flight.id}><strong>{flight.airline} {flight.flight_number}</strong><span>{flight.departure_city} → {flight.arrival_city}</span><span>{money(priceOf(flight))}</span></div>)}</section>}
        </div>
        <aside className="payment-box">
          <h2>Trip total</h2>
          <div className="line"><span>Food</span><strong>{money(foodTotal)}</strong></div>
          <div className="line"><span>Hotel</span><strong>{money(hotelTotal)}</strong></div>
          <div className="line"><span>Flight</span><strong>{money(flightTotal)}</strong></div>
          <div className="line"><span>Duration</span><strong>{tripDuration}</strong></div>
          <hr /><h2>{money(total)}</h2>
          <button className="btn btn-primary full" onClick={() => navigate("/payment", { state: { itinerary } })}>Continue to payment</button>
        </aside>
      </div>
    </section>
  );
}
