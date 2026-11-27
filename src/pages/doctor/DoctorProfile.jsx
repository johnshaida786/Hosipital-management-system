import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import { getProfile, updateProfile } from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { isPhone } from "../../utils/validators";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import FormField from "../../components/FormField";

export default function DoctorProfile() {
  const { data, loading, error } = useApi(getProfile, []);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name || "", specialization: data.specialization || "", qualification: data.qualification || "",
        experience_years: String(data.experience_years ?? 0), phone: data.phone || "",
        consultation_fee: String(data.consultation_fee ?? 0), bio: data.bio || "",
      });
    }
  }, [data]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name.";
    if (!form.specialization.trim()) errs.specialization = "Enter your specialization.";
    if (!/^\d+$/.test(form.experience_years) || Number(form.experience_years) > 70) errs.experience_years = "Enter whole years between 0 and 70.";
    if (Number.isNaN(Number(form.consultation_fee)) || Number(form.consultation_fee) < 0) errs.consultation_fee = "Enter a valid fee.";
    if (form.phone && !isPhone(form.phone)) errs.phone = "Enter a valid phone number.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setAlert(null);
    try {
      const res = await updateProfile(form);
      setAlert({ type: "success", text: res.message });
    } catch (err) {
      setAlert({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile" subtitle="This is what patients see when they search for doctors." />
      <AlertMessage type="danger">{error}</AlertMessage>
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>
      {loading || !form ? (
        <Loader />
      ) : (
        <form className="panel" style={{ maxWidth: 680 }} onSubmit={handleSubmit} noValidate>
          <FormField label="Email" name="email" value={data.email} disabled readOnly hint="Your email cannot be changed." />
          <FormField label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
          <div className="row">
            <div className="col-md-6"><FormField label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} error={errors.specialization} /></div>
            <div className="col-md-6"><FormField label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} /></div>
          </div>
          <div className="row">
            <div className="col-md-4"><FormField label="Experience in years" name="experience_years" inputMode="numeric" value={form.experience_years} onChange={handleChange} error={errors.experience_years} /></div>
            <div className="col-md-4"><FormField label="Consultation fee in INR" name="consultation_fee" inputMode="decimal" value={form.consultation_fee} onChange={handleChange} error={errors.consultation_fee} /></div>
            <div className="col-md-4"><FormField label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} /></div>
          </div>
          <FormField label="About you" name="bio" as="textarea" value={form.bio} onChange={handleChange} />
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
        </form>
      )}
    </>
  );
}
