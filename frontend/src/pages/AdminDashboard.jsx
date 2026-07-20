import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { listingService } from "../services/listingService";
import { bookingService } from "../services/bookingService";
import { paymentService } from "../services/paymentService";
import { ErrorState } from "../components/Skeleton";
import { getApiError } from "../services/api";
import { integrationService } from "../services/integrationService";

export default function AdminDashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [leads, setLeads] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [{ data: listingData }, { data: bookingData }, { data: leadData }, { data: paymentData }] = await Promise.all([listingService.list(), bookingService.list(), integrationService.leads(), paymentService.history()]);
      setListings(listingData);
      setBookings(bookingData);
      setLeads(leadData);
      setPayments(paymentData);
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Admin dashboard</p>
      <h1>System overview</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <div className="metrics-grid">
        <article><span>Listings</span><strong>{listings.length}</strong></article>
        <article><span>Bookings</span><strong>{bookings.length}</strong></article>
        <article><span>Pending bookings</span><strong>{bookings.filter((booking) => booking.status === "PENDING").length}</strong></article>
        <article><span>Payments</span><strong>{payments.length}</strong></article>
      </div>
      <section className="table-card">
        <h2>CRM status</h2>
        {leads.slice(0, 5).map((lead) => (
          <div className="table-row compact-row" key={lead.id}>
            <strong>{lead.email}</strong>
            <span>{lead.activity_type}</span>
            <span className={`status status-${lead.sync_status.toLowerCase()}`}>{lead.sync_status}</span>
          </div>
        ))}
      </section>
      <div className="admin-links">
        <Link to="/admin/users">Users</Link>
        <Link to="/admin/vendors">Vendors</Link>
        <Link to="/admin/listings">Listings</Link>
        <Link to="/admin/booking-approvals">Booking approvals</Link>
        <Link to="/admin/payment-history">Payment history</Link>
        <Link to="/admin/reports">Reports</Link>
      </div>
      </>}
    </section>
  );
}
