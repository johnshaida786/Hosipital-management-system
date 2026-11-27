export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim());
export const isStrongPassword = (v) => !!v && v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v);
export const isPhone = (v) => /^[0-9+\-\s]{7,20}$/.test((v || "").trim());
export const isOtp = (v) => /^\d{6}$/.test((v || "").trim());
