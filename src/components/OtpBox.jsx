import { useEffect, useState } from "react";
import { sendOtp } from "../services/hospitalService";
import { getErrorMessage } from "../services/api";
import { isEmail } from "../utils/validators";
import AlertMessage from "./AlertMessage";

// "Send OTP" button + a 6-digit input.
// purpose: "register" or "login". The parent keeps the typed code in otp/setOtp.
export default function OtpBox({ email, purpose, otp, setOtp, error }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [msg, setMsg] = useState(null);

  // Counts down the "resend" timer one second at a time.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSend = async () => {
    if (!isEmail(email)) {
      setMsg({ type: "danger", text: "Enter a valid email address first." });
      return;
    }
    setSending(true);
    setMsg(null);
    try {
      const res = await sendOtp(email.trim(), purpose);
      setSent(true);
      setCooldown(60);
      setMsg({ type: "success", text: res.message });
    } catch (err) {
      setMsg({ type: "danger", text: getErrorMessage(err) });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="otp-box mb-3">
      <button type="button" className="btn btn-outline-primary" onClick={handleSend} disabled={sending || cooldown > 0}>
        {sending ? "Sending..." : cooldown > 0 ? `Resend OTP in ${cooldown}s` : sent ? "Resend OTP" : "Send OTP to my email"}
      </button>
      <div className="mt-2">
        <AlertMessage type={msg?.type}>{msg?.text}</AlertMessage>
      </div>
      {sent && (
        <div>
          <label htmlFor="otp-input" className="form-label">6-digit code</label>
          <input
            id="otp-input"
            className={`form-control otp-input${error ? " is-invalid" : ""}`}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
          />
          {error && <div className="invalid-feedback">{error}</div>}
          <div className="form-text">The code expires in 5 minutes.</div>
        </div>
      )}
    </div>
  );
}
