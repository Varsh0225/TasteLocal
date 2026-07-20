import { api } from "./api";

export const listingService = {
  list: (params = {}, config = {}) => api.get("/listings/", { params, ...config }),
  categories: () => api.get("/listings/categories/"),
  detail: (id) => api.get(`/listings/${id}/`),
  create: (payload) => api.post("/listings/", payload),
  update: (id, payload) => api.patch(`/listings/${id}/`, payload),
  remove: (id) => api.delete(`/listings/${id}/`)
};
