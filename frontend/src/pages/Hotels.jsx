import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState, ErrorState, SkeletonGrid } from "../components/Skeleton";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../services/api";
import { hotelService } from "../services/hotelService";
import { money, normalizeImageUrl } from "../utils/format";


const pageItems = (data) => Array.isArray(data) ? data : data?.results || [];


export default function Hotels() {
  const [hotels, setHotels] = useState([]);
  const [pagination, setPagination] = useState({ count: 0, next: null, previous: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    city: "",
    min_price: "",
    max_price: "",
    min_rating: "",
    ordering: "name",
    page: 1
  });
  const { showToast } = useToast();

  const loadHotels = async () => {
    setLoading(true);
    setError("");
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      );
      const { data } = await hotelService.list(params);
      setHotels(pageItems(data));
      setPagination(Array.isArray(data) ? { count: data.length, next: null, previous: null } : data);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHotels();
  }, [filters]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value, page: key === "page" ? value : 1 }));
  };

  const addRoom = (room) => {
    const existing = JSON.parse(localStorage.getItem("selectedRooms") || "[]");
    const next = [...new Set([...existing.map(String), String(room.id)])];
    localStorage.setItem("selectedRooms", JSON.stringify(next));
    showToast("Room added to itinerary");
  };

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Hotels</p>
          <h1>Find a stay for your TasteLocal trip</h1>
        </div>
      </div>

      <form className="panel-form" onSubmit={(event) => event.preventDefault()}>
        <div className="form-grid">
          <label>
            <span>Search</span>
            <input value={filters.search} onChange={(event) => updateFilter("search", event.target.value)} placeholder="Hotel, city, address" />
          </label>
          <label>
            <span>City</span>
            <input value={filters.city} onChange={(event) => updateFilter("city", event.target.value)} placeholder="Singapore" />
          </label>
          
          <label>
            <span>Sort</span>
            <select value={filters.ordering} onChange={(event) => updateFilter("ordering", event.target.value)}>
              <option value="name">Name</option>
              <option value="-rating">Top rated</option>
              <option value="price">Price low to high</option>
              <option value="-price">Price high to low</option>
            </select>
          </label>
        </div>
      </form>

      {loading ? <SkeletonGrid /> : error ? <ErrorState message={error} onRetry={loadHotels} /> : (
        <>
          {!hotels.length && <EmptyState title="No hotels found" message="Try changing your search or filters." />}
          <div className="grid cards-grid">
            {hotels.map((hotel) => {
              const availableRooms = hotel.rooms?.filter((room) => room.available) || [];
              const lowestPrice = hotel.lowest_price || availableRooms[0]?.price;

              return (
                <article className="listing-card" key={hotel.id}>
                  <div className="listing-image-wrap">
                    {hotel.image && <img className="listing-image" src={normalizeImageUrl(hotel.image)} alt={hotel.name} />}
                  </div>
                  <div className="listing-body">
                    <div className="listing-meta">
                      <span>{hotel.city}</span>
                      <span>{Number(hotel.rating || 0).toFixed(1)} stars</span>
                    </div>
                    <h2>{hotel.name}</h2>
                    <p>{hotel.description}</p>
                    <div className="listing-footer">
                      <span className="price">{lowestPrice ? `${money(lowestPrice)} / night` : "No rooms"}</span>
                      <span>{availableRooms.length} rooms available</span>
                    </div>
                    <div className="itinerary-item">
                      {availableRooms.length ? availableRooms.map((room) => (
                        <div className="compact-row table-row" key={room.id}>
                          <strong>{room.room_type}</strong>
                          <span>{money(room.price)} / night</span>
                          <span>Up to {room.capacity}</span>
                          <button className="btn btn-light" type="button" onClick={() => addRoom(room)}>Add</button>
                          <Link className="btn btn-primary" to={`/rooms/${room.id}/book`}>Book Now</Link>
                        </div>
                      )) : <p>No rooms available</p>}
                    </div>
                  </div>
                </article>
              );
            })}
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
