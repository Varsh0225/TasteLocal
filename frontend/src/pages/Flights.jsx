import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { EmptyState, ErrorState, SkeletonGrid } from "../components/Skeleton";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../services/api";
import { flightService } from "../services/flightService";
import { money, normalizeImageUrl } from "../utils/format";


const pageItems = (data) => Array.isArray(data) ? data : data?.results || [];
const logoFallback = (airline = "TL") => {
  const initials = airline
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="18" fill="#f4efe6"/><text x="48" y="56" text-anchor="middle" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#2f6b4f">${initials}</text></svg>`)}`;
};


export default function Flights() {
  const [flights, setFlights] = useState([]);
  const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passengers, setPassengers] = useState({});
  const [filters, setFilters] = useState({
    search: "",
    departure_city: "",
    arrival_city: "",
    airline: "",
    min_price: "",
    max_price: "",
    ordering: "departure",
    page: 1
  });
  const navigate = useNavigate();
  const { showToast } = useToast();

  const loadFlights = async () => {
    setLoading(true);
    setError("");
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );
      const { data } = await flightService.list(params);
      setFlights(pageItems(data));
      setPagination(Array.isArray(data) ? { count: data.length, next: null, previous: null } : data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFlights();
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value, page: key === "page" ? value : 1 }));
  };

  const addFlight = (id) => {
    const existing = JSON.parse(localStorage.getItem("selectedFlights") || "[]");
    const next = [...new Set([...existing.map(String), String(id)])];
    localStorage.setItem("selectedFlights", JSON.stringify(next));
    showToast("Flight added to itinerary");
  };

  const bookFlight = (flight) => {
    const count = Number(passengers[flight.id] || 1);
    navigate("/payment", {
      state: {
        bookingType: "FLIGHT",
        bookingPayload: {
          flight_id: flight.id,
          passengers: count
        },
        summary: {
          title: `${flight.airline} ${flight.flight_number}`,
          amount: Number(flight.price || 0) * count,
          details: `${flight.departure_city} to ${flight.arrival_city}, ${count} passenger(s)`
        }
      }
    });
  };

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Flights</p>
          <h1>Book travel into your food route</h1>
        </div>
      </div>

      <form className="panel-form" onSubmit={(event) => event.preventDefault()}>
        <div className="form-grid">
          <label>
            <span>Search</span>
            <input value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} placeholder="Airline, flight, city" />
          </label>
          
          <label>
            <span>Sort</span>
            <select value={filters.ordering} onChange={(event) => updateFilter("ordering", event.target.value)}>
              <option value="departure">Departure soonest</option>
              <option value="-departure">Departure latest</option>
              <option value="price">Price low to high</option>
              <option value="-price">Price high to low</option>
              <option value="airline">Airline</option>
            </select>
          </label>
        </div>
      </form>

      {loading ? <SkeletonGrid /> : error ? <ErrorState message={error} onRetry={loadFlights} /> : (
        <>
          {!flights.length && <EmptyState title="No flights found" message="Try changing your route, airline, or price filters." />}
          <div className="grid cards-grid">
            {flights.map((flight) => (
              <article className="listing-card" key={flight.id}>
                <div className="listing-body">
                  <div className="listing-meta">
                    <span>{flight.flight_number}</span>
                    <span>{flight.available_seats} seats</span>
                  </div>
                  <h2>
                    <img
                      src={flight.airline_logo ? normalizeImageUrl(flight.airline_logo) : logoFallback(flight.airline)}
                      alt={`${flight.airline} logo`}
                      style={{ width: 32, height: 32, objectFit: "contain", marginRight: 8, verticalAlign: "middle" }}
                      onError={(event) => {
                        event.currentTarget.src = logoFallback(flight.airline);
                      }}
                    />
                    {flight.airline}
                  </h2>
                  <p>{flight.departure_city} to {flight.arrival_city}</p>
                  <p>{new Date(flight.departure).toLocaleString()} - {new Date(flight.arrival).toLocaleString()}</p>
                  <div className="listing-footer">
                    <span className="price">{money(flight.price)}</span>
                    <span>{flight.duration || "Direct route"}</span>
                  </div>
                  <div className="compact-row table-row">
                    <label>
                      <span>Passengers</span>
                      <input type="number" min="1" max={flight.available_seats} value={passengers[flight.id] || 1} onChange={(event) => setPassengers({ ...passengers, [flight.id]: event.target.value })} />
                    </label>
                    <button className="btn btn-light" type="button" onClick={() => addFlight(flight.id)}>Add</button>
                    <button className="btn btn-primary" type="button" onClick={() => bookFlight(flight)}>Book Flight</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="pagination-row">
            <button className="btn btn-light" disabled={!pagination?.previous} onClick={() => updateFilter("page", Math.max(Number(filters.page) - 1, 1))}>Previous</button>
            <span>Page {filters.page}</span>
            <button className="btn btn-light" disabled={!pagination?.next} onClick={() => updateFilter("page", Number(filters.page) + 1)}>Next</button>
          </div>
        </>
      )}
    </section>
  );
}
