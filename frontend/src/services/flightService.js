import { api } from "./api";


export const flightService = {
  list: (params = {}) => api.get("/flights/", { params }),
  detail: (id) => api.get(`/flights/${id}/`),
  bookFlight: (payload) => api.post("/flight-bookings/", payload),
  flightBookings: () => api.get("/flight-bookings/"),
  updateFlightBookingStatus: (id, status) => api.patch(`/flight-bookings/${id}/status/`, { status })
};


export const getFlights = (params = {}) => flightService.list(params);
