import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { roleHomePath } from "../utils/format";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "TOURIST" });
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    const user = await register(form);
    navigate(user.role === "VENDOR" ? "/vendor/profile" : roleHomePath(user.role));
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Join TasteLocal</p>
        <h1>Create account</h1>
        <label><span>Name</span><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required /></label>
        <label><span>Email</span><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label><span>Password</span><input type="password" minLength="8" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>
        <label><span>Account type</span><select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="TOURIST">Tourist</option><option value="VENDOR">Vendor</option></select></label>
        <button className="btn btn-primary full" type="submit" disabled={loading}>{loading ? "Creating..." : "Register"}</button>
        <p>Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </section>
  );
}
