import { api } from "./api";


export const attractionService = {
  list: () => api.get("/attractions/"),
  detail: (id) => api.get(`/attractions/${id}/`)
};


export const getAttractions = () => attractionService.list();
