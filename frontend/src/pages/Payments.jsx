import { useEffect, useState } from "react";

import StatusBadge from "../components/StatusBadge";
import { EmptyState, ErrorState } from "../components/Skeleton";
import { getApiError } from "../services/api";
import { paymentService } from "../services/paymentService";
import { money } from "../utils/format";


export default function Payments() {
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

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="page-shell">
      <p className="eyebrow">Payments</p>
      <h1>Your payment history</h1>
      {loading ? <div className="detail-loading" /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <div className="table-card">
          {payments.length ? payments.map((payment) => (
            <div className="table-row" key={payment.id}>
              <strong>{payment.payment_reference}</strong>
              <span>{payment.booking_id}</span>
              <span>{payment.booking_type}</span>
              <span>{money(payment.amount)}</span>
              <StatusBadge status={payment.status} />
              <span>{new Date(payment.created).toLocaleString()}</span>
            </div>
          )) : (
            <EmptyState title="No payments yet" message="Completed demo payments will appear here." />
          )}
        </div>
      )}
    </section>
  );
}
