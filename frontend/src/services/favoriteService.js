import { api } from "./api";

export const favoriteService = {
  list: () => api.get("/favorites/"),
  create: (listingId) => api.post("/favorites/", { listing_id: listingId }),
  remove: (id) => api.delete(`/favorites/${id}/`)
};
