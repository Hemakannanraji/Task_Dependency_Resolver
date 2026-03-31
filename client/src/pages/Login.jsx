import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import api from "../services/api.js";

const Login = () => {
  const { token, loginWithToken, user } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const adminEmail =
    import.meta.env.VITE_DEMO_ADMIN_EMAIL || import.meta.env.VITE_ADMIN_EMAIL || "";
  const adminPassword =
    import.meta.env.VITE_DEMO_ADMIN_PASSWORD || import.meta.env.VITE_ADMIN_PASSWORD || "";

  useEffect(() => {
    if (token && user) {
      navigate(user.role === "Admin" ? "/admin" : "/dashboard");
    }
  }, [token, user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      loginWithToken(data.token);
      if (data.user?.role === "Admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    }
  };

  const handleAdminFill = () => {
    if (!adminEmail || !adminPassword) {
      setError(
        "Admin demo is not configured yet. Set VITE_DEMO_ADMIN_EMAIL and VITE_DEMO_ADMIN_PASSWORD in client environment."
      );
      return;
    }
    setError("");
    setMode("login");
    setForm((prev) => ({
      ...prev,
      email: adminEmail,
      password: adminPassword,
    }));
  };

  return (
    <div className="auth-shell">
      <div className="auth-aside">
        <div>
          <p className="auth-meta">Smart Task Resolver</p>
          <h1 className="section-title auth-title">
            Stay on top of your tasks without the confusion.
          </h1>
          <p className="text-small">
            Track what depends on what, request approvals, and get things done on
            time.
          </p>
        </div>
        <div className="auth-highlight">
          Admins approve completions. Users request and stay informed.
        </div>
      </div>

      <div className="auth-main">
        <div className="row row-between">
          <div>
            <h2 className="section-title auth-subtitle">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-small text-muted">
              {mode === "login"
                ? "Sign in with your email and password."
                : "Set up your profile to start managing tasks."}
            </p>
          </div>
          <span className="auth-pill">
            {mode === "login" ? "Login" : "Register"}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="form-grid auth-form">
          {mode === "register" && (
            <div className="stack-sm">
              <label className="form-label">Full Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                className="input"
                required
              />
            </div>
          )}
          <div className="stack-sm">
            <label className="form-label">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email"
              className="input"
              required
            />
          </div>
          <div className="stack-sm">
            <label className="form-label">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="input"
              required
            />
          </div>
          {error && <p className="text-small text-danger">{error}</p>}
          <div className="row row-between row-wrap gap-sm">
            <button type="submit" className="btn btn-primary">
              {mode === "login" ? "Login" : "Register"}
            </button>
            {mode === "login" && (
              <button type="button" className="btn btn-ghost">
                Forgot password?
              </button>
            )}
          </div>
        </form>

        <div className="row row-between row-wrap gap-sm auth-footer">
          <button
            className="btn btn-outline"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
          >
            {mode === "login"
              ? "Need an account? Register"
              : "Already have an account? Login"}
          </button>
          <button className="btn btn-outline" onClick={handleAdminFill}>
            Load Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
