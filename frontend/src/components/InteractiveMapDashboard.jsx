import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const hasValidCoordinates = (listing) => {
  const lat = Number(listing.latitude);
  const lng = Number(listing.longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

export default function InteractiveMapDashboard({ listings }) {
  const mappable = useMemo(() => listings.filter(hasValidCoordinates), [listings]);
  const [selectedId, setSelectedId] = useState(mappable[0]?.id);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = mappable.find((listing) => listing.id === selectedId) || mappable[0];
  const query = selected ? `${selected.latitude},${selected.longitude}` : "";
  const encodedQuery = encodeURIComponent(query);
  const directions = selected ? `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}` : "#";

  if (!mappable.length) return <div className="integration-status">No map-ready listings are available yet.</div>;

  return (
    <section className="map-dashboard">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Live map discovery</p>
          <h2>Explore by location</h2>
        </div>
        {selected && <a className="btn btn-secondary" href={directions} target="_blank" rel="noreferrer">Get directions</a>}
      </div>
      <div className="map-dashboard-grid">
        {failed ? (
          <div className="map-fallback">Map preview is temporarily unavailable.</div>
        ) : (
          <div className="map-frame">
            {!loaded && <div className="map-placeholder">Loading map...</div>}
            <iframe title="TasteLocal Explore map" src={`https://www.google.com/maps?q=${encodedQuery}&output=embed`} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
          </div>
        )}
        <div className="marker-list">
          {mappable.map((listing) => (
            <button className={listing.id === selected?.id ? "marker-item active" : "marker-item"} type="button" key={listing.id} onClick={() => { setSelectedId(listing.id); setLoaded(false); setFailed(false); }}>
              <strong>{listing.title}</strong>
              <span>{listing.location}</span>
            </button>
          ))}
          {selected && <Link className="btn btn-primary full" to={`/food/${selected.id}`}>View food details</Link>}
        </div>
      </div>
    </section>
  );
}
