import { useState } from "react";
import { Link } from "react-router-dom";
import { integrationService } from "../services/integrationService";
import { getApiError } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function FoodAssistant() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [reply, setReply] = useState(null);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const ask = async (event) => {
    event.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError("");
    try {
      const { data } = await integrationService.chat({ message });
      setReply(data);
    } catch (error) {
      const message = getApiError(error);
      setError(message);
      setReply(null);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="assistant-widget">
      <p className="eyebrow">Food assistant</p>
      <form onSubmit={ask}>
        <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask for cheap food, street eats, or top-rated spots" />
        <button className="btn btn-secondary" type="submit" disabled={loading}>{loading ? "Thinking..." : "Ask"}</button>
      </form>
      {loading && <div className="typing-indicator"><span /> <span /> <span /></div>}
      {error && !loading && <div className="integration-status error">{error}</div>}
      {reply && (
        <div className="assistant-thread">
          <p>{reply.answer || "AI recommendations are temporarily unavailable."}</p>
          {reply.recommendations?.length ? reply.recommendations.map((listing) => <Link key={listing.id} to={`/food/${listing.id}`}>{listing.title}<span>{listing.location}</span></Link>) : null}
        </div>
      )}
    </section>
  );
}
