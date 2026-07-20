import { Link, useLocation } from "react-router-dom";
import { money } from "../utils/format";

export default function PaymentSuccess() {
  const { state } = useLocation();
  const bookingId = state?.booking_id || state?.booking?.booking_id || "Confirmed";
  return (
    <section className="page-shell narrow">
      <div className="table-card" style={{ maxWidth: 560, margin: "48px auto", textAlign: "center", padding: 36 }}>
        <div style={{ width: 60, height: 60, display: "grid", placeItems: "center", margin: "0 auto 18px", borderRadius: "50%", background: "#e4f5ec", color: "#146b52", fontSize: "2rem", fontWeight: 900 }}>✓</div>
        <p className="eyebrow">Payment complete</p>
        <h1>Your booking is confirmed</h1>
        <p>Thank you for choosing TasteLocal. Your booking details are ready in your history.</p>
        <div className="profile-panel" style={{ textAlign: "left", margin: "24px 0" }}>
          <span>Booking ID</span><strong>{bookingId}</strong>
          <span>Payment reference</span><strong>{state?.payment_reference || "Paid"}</strong>
          <span>Amount paid</span><strong>{state?.amount ? money(state.amount) : "Completed"}</strong>
        </div>
        <div className="button-row" style={{ justifyContent: "center" }}>
          <Link className="btn btn-primary" to="/bookings">View booking history</Link>
          <Link className="btn btn-light" to="/explore">Explore more food</Link>
        </div>
      </div>
    </section>
  );
}
