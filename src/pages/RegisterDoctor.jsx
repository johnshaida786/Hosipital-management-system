import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerDoctor } from "../services/hospitalService";
import { getErrorMessage } from "../services/api";
import { isEmail, isOtp, isPhone, isStrongPassword } from "../utils/validators";
import AlertMessage from "../components/AlertMessage";
import FormField from "../components/FormField";
import OtpBox from "../components/OtpBox";

const EMPTY = {
  name: "", email: "", password: "", confirm: "", specialization: "", qualification: "",
  experience_years: "", phone: "", consultation_fee: "", bio: "",
};

export default function RegisterDoctor() {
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
    if (!form.specialization.trim()) e.specialization = "Enter your specialization.";
    if (form.experience_years !== "" && (!/^\d+$/.test(form.experience_years) || Number(form.experience_years) > 70))
      e.experience_years = "Enter whole years between 0 and 70.";
    if (form.consultation_fee !== "" && (Number.isNaN(Number(form.consultation_fee)) || Number(form.consultation_fee) < 0))
      e.consultation_fee = "Enter a valid fee.";
    if (form.phone && !isPhone(form.phone)) e.phone = "Enter a valid phone number.";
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
      const res = await registerDoctor({ ...payload, otp });
      navigate("/login", { state: { message: res.message } });
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-card wide">
        <h1 className="h2">Create a doctor account</h1>
        <p className="text-muted">We verify your email with a one-time code.</p>
        <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>

        <form onSubmit={handleSubmit} noValidate>
          <div className="row">
            <div className="col-md-6"><FormField label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" /></div>
            <div className="col-md-6"><FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" /></div>
          </div>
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
            <div className="col-md-6"><FormField label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} error={errors.specialization} placeholder="e.g. Cardiology" /></div>
            <div className="col-md-6"><FormField label="Qualification (optional)" name="qualification" value={form.qualification} onChange={handleChange} placeholder="e.g. MBBS, MD" /></div>
          </div>
          <div className="row">
            <div className="col-md-4"><FormField label="Experience in years (optional)" name="experience_years" inputMode="numeric" value={form.experience_years} onChange={handleChange} error={errors.experience_years} /></div>
            <div className="col-md-4"><FormField label="Consultation fee in INR (optional)" name="consultation_fee" inputMode="decimal" value={form.consultation_fee} onChange={handleChange} error={errors.consultation_fee} /></div>
            <div className="col-md-4"><FormField label="Phone (optional)" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} autoComplete="tel" /></div>
          </div>
          <FormField label="About you (optional)" name="bio" as="textarea" value={form.bio} onChange={handleChange} />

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
