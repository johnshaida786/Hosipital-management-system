import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { login, loginWithOtp } from "../services/hospitalService";
import { getErrorMessage } from "../services/api";
import { isEmail, isOtp } from "../utils/validators";
import AlertMessage from "../components/AlertMessage";
import FormField from "../components/FormField";
import OtpBox from "../components/OtpBox";

export default function Login() {
  const { user, saveLogin, expiredMessage } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("password"); // "password" or "otp"
  const [form, setForm] = useState({ email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={`/${user.role}`} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setAlert(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!isEmail(form.email)) errs.email = "Enter a valid email address.";
    if (mode === "password" && !form.password) errs.password = "Enter your password.";
    if (mode === "otp" && !isOtp(otp)) errs.otp = "Enter the 6-digit code from your email.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    setAlert(null);
    try {
      const res =
        mode === "password"
          ? await login(form.email.trim(), form.password)
          : await loginWithOtp(form.email.trim(), otp);
      saveLogin(res.data);
      navigate(`/${res.data.user.role}`, { replace: true });
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card">
        <h1 className="h2">Log in</h1>
        <AlertMessage type="success">{location.state?.message}</AlertMessage>
        <AlertMessage type="warning">{expiredMessage}</AlertMessage>
        <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

        <div className="auth-tabs" role="tablist">
          <button type="button" className={mode === "password" ? "active" : ""} onClick={() => switchMode("password")}>
            Email and password
          </button>
          <button type="button" className={mode === "otp" ? "active" : ""} onClick={() => switchMode("otp")}>
            One-time code
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange}
            error={errors.email} autoComplete="email" />

          {mode === "password" ? (
            <FormField label="Password" name="password" type="password" value={form.password}
              onChange={handleChange} error={errors.password} autoComplete="current-password" />
          ) : (
            <OtpBox email={form.email} purpose="login" otp={otp} setOtp={setOtp} error={errors.otp} />
          )}

          <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-3 mb-0 text-muted">
          New here? <Link to="/register/patient">Sign up as a patient</Link> or{" "}
          <Link to="/register/doctor">as a doctor</Link>.
        </p>
      </div>
    </div>
  );
}
