import { api } from "@/lib/api";

export const login = async (credentials: any) => {
  const res = await api.post("/auth/login", credentials);
  return res.data;
};

export const getClinicInfo = async () => {
  const res = await api.get("/admin/clinic");
  return res.data;
};
