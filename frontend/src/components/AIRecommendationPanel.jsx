import { useState } from "react";
import { Link } from "react-router-dom";
import { integrationService } from "../services/integrationService";
import { getApiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { money } from "../utils/format";

export default function AIRecommendationPanel({ categories, listings = [] }) {
  const [form, setForm] = useState({ cuisine: "", budget: "", location: "", category_id: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const localRecommendations = () => {
    const budget = Number(form.budget || 0);
    const cuisine = form.cuisine.trim().toLowerCase();
    const location = form.location.trim().toLowerCase();
    const categoryId = String(form.category_id || "");

    const matches = listings
      .filter((listing) => {
        const text = `${listing.title || ""} ${listing.description || ""}`.toLowerCase();
        const listingLocation = `${listing.location || ""}`.toLowerCase();
        const listingCategory = String(listing.category?.id || listing.category || "");
        return (!budget || Number(listing.price || 0) <= budget)
          && (!cuisine || text.includes(cuisine))
          && (!location || listingLocation.includes(location))
          && (!categoryId || listingCategory === categoryId);
      })
      .sort((a, b) => Number(b.rating_avg || 0) - Number(a.rating_avg || 0))
      .slice(0, 3);

    const fallback = matches.length ? matches : listings.slice(0, 3);
    return {
      summary: "Recommended from live TasteLocal listings.",
      recommendations: fallback.map((listing, index) => ({
        listing,
        match_score: Math.max(82, 96 - index * 5),
        reason: `${listing.location || "Local favorite"} fits your current TasteLocal search.`
      }))
    };
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = {
        cuisine: form.cuisine || undefined,
        budget: form.budget || undefined,
        location: form.location || undefined,
        category_id: form.category_id || undefined
      };
      const { data } = await integrationService.recommendations(payload);
      setResult(data);
    } catch (error) {
      const message = getApiError(error);
      const fallback = localRecommendations();
      setResult(fallback);
      setError("AI service is unavailable, so these are ranked from live listings.");
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="smart-panel">
      <div>
        <p className="eyebrow">Recommended for you</p>
        <h2>Ask TasteLocal AI</h2>
      </div>
      <form className="smart-form" onSubmit={submit}>
        <input placeholder="Cuisine or craving" value={form.cuisine} onChange={(event) => setForm({ ...form, cuisine: event.target.value })} />
        <input placeholder="Area" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
        <input type="number" min="0" step="0.01" placeholder="Max budget" value={form.budget} onChange={(event) => setForm({ ...form, budget: event.target.value })} />
        <select value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>
          <option value="">Any category</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
        <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? "Finding..." : "Get recommendations"}</button>
      </form>
      {loading && <div className="integration-status">TasteLocal AI is ranking nearby matches...</div>}
      {error && !loading && <div className="integration-status error">{error}</div>}
      {result && (
        <div className="recommendation-results">
          <p>{result.summary || "Here are the strongest matches we found."}</p>
          {result.recommendations?.length ? result.recommendations.map((item) => (
            <Link className="recommendation-item" to={`/food/${item.listing.id}`} key={item.listing.id}>
              <strong>{item.listing.title}</strong>
              <span>{money(item.listing.price)} / {item.match_score}% match</span>
              <p>{item.reason}</p>
            </Link>
          )) : <div className="integration-status">No AI matches yet. Try a different cuisine, area, or budget.</div>}
        </div>
      )}
    </section>
  );
}
