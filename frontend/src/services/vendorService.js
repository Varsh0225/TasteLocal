import { api } from "./api";

export const vendorService = {
  profile: () => api.get("/vendors/profile/"),
  create: (payload) => api.post("/vendors/profile/", payload),
  update: (payload) => api.patch("/vendors/profile/", payload),
  adminList: () => api.get("/vendors/admin/vendors/")
};


