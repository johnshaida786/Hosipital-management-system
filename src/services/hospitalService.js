import api from "./api";

// Every function returns the "data" part of { success, message, data }.
const unwrap = (promise) => promise.then((res) => res.data);

// ---- Auth ----
export const sendOtp = (email, purpose) => unwrap(api.post("/sendotp", { email, purpose }));
export const registerPatient = (payload) => unwrap(api.post("/registerpatient", payload));
export const registerDoctor = (payload) => unwrap(api.post("/registerdoctor", payload));
export const login = (email, password) => unwrap(api.post("/login", { email, password }));
export const loginWithOtp = (email, otp) => unwrap(api.post("/loginotp", { email, otp }));
export const logoutRequest = () => unwrap(api.post("/logout"));
export const getSession = () => unwrap(api.get("/session"));

// ---- Profile ----
export const getProfile = () => unwrap(api.get("/profile")).then((r) => r.data);
export const updateProfile = (payload) => unwrap(api.put("/profile", payload));

// ---- Doctors / patients ----
export const getDoctors = () => unwrap(api.get("/getdoctors")).then((r) => r.data);
export const getDoctorById = (id) => unwrap(api.get(`/getdoctors/${id}`)).then((r) => r.data);
export const getPatients = () => unwrap(api.get("/getpatients")).then((r) => r.data);

// ---- Availability ----
export const getAvailability = (doctorId) => unwrap(api.get(`/getavailability/${doctorId}`)).then((r) => r.data);
export const addAvailability = (payload) => unwrap(api.post("/addavailability", payload));
export const updateAvailability = (id, payload) => unwrap(api.put(`/updateavailability/${id}`, payload));
export const deleteAvailability = (id) => unwrap(api.delete(`/deleteavailability/${id}`));

// ---- Appointments ----
export const getAppointments = (status) =>
  unwrap(api.get("/getappointments", { params: status ? { status } : {} })).then((r) => r.data);
export const bookAppointment = (availability_id, reason) =>
  unwrap(api.post("/bookappointment", { availability_id, reason }));
export const cancelAppointment = (appointment_id) =>
  unwrap(api.post("/cancelappointment", { appointment_id }));
export const completeAppointment = (appointment_id) =>
  unwrap(api.post("/completeappointment", { appointment_id }));
