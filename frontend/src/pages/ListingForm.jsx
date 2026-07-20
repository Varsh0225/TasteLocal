import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { listingService } from "../services/listingService";
import { getApiError } from "../services/api";
import { useToast } from "../context/ToastContext";
import { ErrorState } from "../components/Skeleton";

export default function ListingForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category_id: "",
    price: "",
    location: "",
    latitude: "",
    longitude: "",
    images: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data: categoryData } = await listingService.categories();
      setCategories(categoryData);
      if (editing) {
        const { data } = await listingService.detail(id);
        setForm({
          title: data.title,
          description: data.description,
          category_id: data.category?.id || "",
          price: data.price,
          location: data.location,
          latitude: data.latitude || "",
          longitude: data.longitude || "",
          images: data.images || []
        });
      }
    } catch (loadError) {
      setError(getApiError(loadError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id, editing]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = { ...form, category_id: Number(form.category_id), price: String(form.price), images: form.images };
    if (!payload.latitude) delete payload.latitude;
    if (!payload.longitude) delete payload.longitude;
    try {
      editing ? await listingService.update(id, payload) : await listingService.create(payload);
      showToast(editing ? "Listing updated." : "Listing created.");
      navigate("/vendor");
    } catch (error) {
      showToast(getApiError(error), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="page-shell narrow"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell narrow"><ErrorState message={error} onRetry={load} /></section>;

  return (
    <section className="page-shell narrow">
      <p className="eyebrow">{editing ? "Edit listing" : "Add listing"}</p>
      <h1>{editing ? "Update food experience" : "Create food experience"}</h1>
      <form className="panel-form" onSubmit={submit}>
        <label><span>Title</span><input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required /></label>
        <label><span>Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label>
        <label><span>Category</span><select value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })} required><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label><span>Price</span><input type="number" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label>
        <label><span>Location</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required /></label>
        <div className="form-grid"><label><span>Latitude</span><input value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} /></label><label><span>Longitude</span><input value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} /></label></div>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create listing"}</button>
      </form>
    </section>
  );
}
