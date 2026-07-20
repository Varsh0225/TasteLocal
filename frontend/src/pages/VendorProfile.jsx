import { useEffect, useState } from "react";
import { getApiError } from "../services/api";
import { vendorService } from "../services/vendorService";
import { useToast } from "../context/ToastContext";
import { ErrorState } from "../components/Skeleton";

export default function VendorProfile() {
  const [form, setForm] = useState({ business_name: "", description: "", location: "", contact_info: "" });
  const [profileExists, setProfileExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await vendorService.profile();
      setForm({
        business_name: data.business_name || "",
        description: data.description || "",
        location: data.location || "",
        contact_info: data.contact_info || ""
      });
      setProfileExists(true);
    } catch (loadError) {
      if (loadError.response?.status === 404) {
        setProfileExists(false);
      } else {
        setError(getApiError(loadError));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      profileExists ? await vendorService.update(form) : await vendorService.create(form);
      setProfileExists(true);
      showToast("Vendor profile saved.");
    } catch (error) {
      showToast(getApiError(error), "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <section className="page-shell narrow"><div className="detail-loading" /></section>;
  if (error) return <section className="page-shell narrow"><ErrorState message={error} onRetry={loadProfile} /></section>;

  return (
    <section className="page-shell narrow">
      <p className="eyebrow">Vendor setup</p>
      <h1>{profileExists ? "Update vendor profile" : "Create vendor profile"}</h1>
      <form className="panel-form" onSubmit={submit}>
        <label><span>Business name</span><input value={form.business_name} onChange={(event) => setForm({ ...form, business_name: event.target.value })} required /></label>
        <label><span>Description</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} /></label>
        <label><span>Location</span><input value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required /></label>
        <label><span>Contact info</span><input value={form.contact_info} onChange={(event) => setForm({ ...form, contact_info: event.target.value })} required /></label>
        <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save profile"}</button>
      </form>
    </section>
  );
}
