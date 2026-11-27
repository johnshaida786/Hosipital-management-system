import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerPatient } from "../services/hospitalService";
import { getErrorMessage } from "../services/api";
import { isEmail, isOtp, isPhone, isStrongPassword } from "../utils/validators";
import AlertMessage from "../components/AlertMessage";
import FormField from "../components/FormField";
import OtpBox from "../components/OtpBox";
import { todayStr } from "../utils/format";

const EMPTY = { name: "", email: "", password: "", confirm: "", phone: "", date_of_birth: "", gender: "" };

export default function RegisterPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Enter your full name.";
    if (!isEmail(form.email)) e.email = "Enter a valid email address.";
    if (!isStrongPassword(form.password)) e.password = "Use at least 8 characters with a letter and a number.";
    if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    if (form.phone && !isPhone(form.phone)) e.phone = "Enter a valid phone number.";
    if (form.date_of_birth && form.date_of_birth > todayStr()) e.date_of_birth = "Date of birth cannot be in the future.";
    if (!isOtp(otp)) e.otp = "Request an OTP and enter the 6-digit code.";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSubmitting(true);
    setAlert(null);
    try {
      const { confirm, ...payload } = form;
      const res = await registerPatient({ ...payload, otp });
      navigate("/login", { state: { message: res.message } });
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card">
        <h1 className="h2">Create a patient account</h1>
        <p className="text-muted">We verify your email with a one-time code.</p>
        <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
          <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" />
          <div className="row">
            <div className="col-md-6">
              <FormField label="Password" name="password" type="password" value={form.password} onChange={handleChange}
                error={errors.password} autoComplete="new-password" hint="At least 8 characters, with a letter and a number." />
            </div>
            <div className="col-md-6">
              <FormField label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange}
                error={errors.confirm} autoComplete="new-password" />
            </div>
          </div>
          <div className="row">
            <div className="col-md-6">
              <FormField label="Phone (optional)" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" />
            </div>
            <div className="col-md-6">
              <FormField label="Date of birth (optional)" name="date_of_birth" type="date" max={todayStr()}
                value={form.date_of_birth} onChange={handleChange} error={errors.date_of_birth} />
            </div>
          </div>
          <FormField label="Gender (optional)" name="gender" as="select" value={form.gender} onChange={handleChange}>
            <option value="">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </FormField>

          <OtpBox email={form.email} purpose="register" otp={otp} setOtp={setOtp} error={errors.otp} />

          <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-3 mb-0 text-muted">Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </div>
  );
}
