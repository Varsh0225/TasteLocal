import { useMemo, useState } from "react";

const isValidCoordinate = (latitude, longitude) => {
  const lat = Number(latitude);
  const lng = Number(longitude);
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

export default function GoogleMapPanel({ listing }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const mapData = useMemo(() => {
    if (isValidCoordinate(listing?.latitude, listing?.longitude)) {
      const query = `${listing.latitude},${listing.longitude}`;
      return {
        query,
        src: `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`,
        directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`,
        available: true
      };
    }
    if (listing?.location) {
      const query = listing.location;
      return {
        query,
        src: `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`,
        directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`,
        available: true
      };
    }
    return { available: false };
  }, [listing]);

  return (
    <section className="map-panel">
      <div>
        <h2>Location</h2>
        <p>{listing?.location || "Location details are unavailable."}</p>
        {mapData.available && <a className="btn btn-secondary" href={mapData.directions} target="_blank" rel="noreferrer">Open directions</a>}
      </div>
      {!mapData.available || failed ? (
        <div className="map-fallback">Map preview is unavailable for this location.</div>
      ) : (
        <div className="map-frame">
          {!loaded && <div className="map-placeholder">Loading map...</div>}
          <iframe
            title={`${listing?.title || "TasteLocal"} map`}
            src={mapData.src}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        </div>
      )}
    </section>
  );
}
