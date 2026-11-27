import { useEffect, useState } from "react";
import useApi from "../../hooks/useApi";
import { getProfile, updateProfile } from "../../services/hospitalService";
import { getErrorMessage } from "../../services/api";
import { isPhone } from "../../utils/validators";
import { todayStr } from "../../utils/format";
import Loader from "../../components/Loader";
import AlertMessage from "../../components/AlertMessage";
import PageHeader from "../../components/PageHeader";
import FormField from "../../components/FormField";

export default function PatientProfile() {
  const { data, loading, error } = useApi(getProfile, []);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name || "", phone: data.phone || "", date_of_birth: data.date_of_birth || "",
        gender: data.gender || "", blood_group: data.blood_group || "", address: data.address || "",
      });
    }
  }, [data]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Enter your full name.";
    if (form.phone && !isPhone(form.phone)) errs.phone = "Enter a valid phone number.";
    if (form.date_of_birth && form.date_of_birth > todayStr()) errs.date_of_birth = "Date of birth cannot be in the future.";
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
      <PageHeader title="Profile" subtitle="Keep your details up to date." />
      <AlertMessage type="danger">{error}</AlertMessage>
      <AlertMessage type={alert?.type} onClose={() => setAlert(null)}>{alert?.text}</AlertMessage>
      {loading || !form ? (
        <Loader />
      ) : (
        <form className="panel" style={{ maxWidth: 640 }} onSubmit={handleSubmit} noValidate>
          <FormField label="Email" name="email" value={data.email} disabled hint="Your email cannot be changed." readOnly />
          <FormField label="Full name" name="name" value={form.name} onChange={handleChange} error={errors.name} />
          <div className="row">
            <div className="col-md-6"><FormField label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} /></div>
            <div className="col-md-6"><FormField label="Date of birth" name="date_of_birth" type="date" max={todayStr()} value={form.date_of_birth} onChange={handleChange} error={errors.date_of_birth} /></div>
          </div>
          <div className="row">
            <div className="col-md-6">
              <FormField label="Gender" name="gender" as="select" value={form.gender} onChange={handleChange}>
                <option value="">Prefer not to say</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </FormField>
            </div>
            <div className="col-md-6"><FormField label="Blood group" name="blood_group" maxLength={5} value={form.blood_group} onChange={handleChange} placeholder="e.g. O+" /></div>
          </div>
          <FormField label="Address" name="address" maxLength={255} value={form.address} onChange={handleChange} />
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
        </form>
      )}
    </>
  );
}
