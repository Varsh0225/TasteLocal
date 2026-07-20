import { api } from "./api";

export const reviewService = {
  listForListing: (listingId) => api.get(`/reviews/${listingId}/`),
  create: (payload) => api.post("/reviews/", payload)
};
