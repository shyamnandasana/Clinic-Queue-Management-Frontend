import { api } from "@/lib/api";

export const getDoctorQueue = async () => {
  const res = await api.get("/doctor/queue");
  return res.data;
};

export const addPrescription = async (data: { appointmentId: string; medicines: string; notes: string }) => {
  const { appointmentId, ...payload } = data;
  const res = await api.post(`/appointments/${appointmentId}/prescription`, payload);
  return res.data;
};

export const addReport = async (data: { appointmentId: string; diagnosis: string; tests: string; remarks: string }) => {
  const { appointmentId, ...payload } = data;
  const res = await api.post(`/appointments/${appointmentId}/report`, payload);
  return res.data;
};