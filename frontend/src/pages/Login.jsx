import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { roleHomePath } from "../utils/format";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login, googleLogin, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    try{

    const user = await login(form);

    navigate(
        location.state?.from?.pathname 
        || roleHomePath(user.role)
    );

}
catch(error){

    showToast(
        "Invalid email or password",
        "error"
    );

}
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Welcome back</p>
        <h1>Log in</h1>
        <label><span>Email</span><input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required /></label>
        <label><span>Password</span><input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required /></label>
        <button className="btn btn-primary full" type="submit" disabled={loading}>{loading ? "Logging in..." : "Login"}</button>
        <button className="btn btn-light full" type="button" onClick={() => showToast("Paste a Google ID token in the frontend integration step, then call /auth/google/.", "info")}>Continue with Google</button>
        <p>New here? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  );
}
