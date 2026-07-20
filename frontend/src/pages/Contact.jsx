import { useState } from "react";
import { integrationService } from "../services/integrationService";
import { getApiError } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function Contact() {
  const [form, setForm] = useState({ email: "", firstname: "", lastname: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const { showToast } = useToast();

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage("");
    try {
      const { data } = await integrationService.contact(form);
      const message = data.sync_status === "PENDING"
        ? "Contact request saved. CRM synchronization will retry shortly."
        : data.sync_status === "FAILED"
          ? "Contact request saved, but CRM synchronization needs attention."
          : "Contact request sent.";
      setStatusMessage(message);
      showToast(message);
      setForm({ email: "", firstname: "", lastname: "", message: "" });
    } catch (error) {
      const message = getApiError(error);
      setStatusMessage(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-shell narrow">
      <p className="eyebrow">Contact</p>
      <h1>Talk to TasteLocal</h1>
      <form className="panel-form" onSubmit={submit}>
        <label><span>Email</span><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label><span>First name</span><input value={form.firstname} onChange={(event) => setForm({ ...form, firstname: event.target.value })} /></label>
        <label><span>Last name</span><input value={form.lastname} onChange={(event) => setForm({ ...form, lastname: event.target.value })} /></label>
        <label><span>Message</span><textarea value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
        <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? "Sending..." : "Send"}</button>
      </form>
      {statusMessage && <div className="integration-status">{statusMessage}</div>}
    </section>
  );
}
