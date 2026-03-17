import { api } from "@/lib/api";

export const getClinicInfo = async () => {
  const res = await api.get("/admin/clinic");
  return res.data;
};

export const getUsers = async () => {
  const res = await api.get("/admin/users");
  return res.data;
};

export const createUser = async (userData: any) => {
  const res = await api.post("/admin/users", userData);
  return res.data;
};