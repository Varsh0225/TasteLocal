import { api } from "./api";


export const paymentService = {
  demoPayment: (payload) => api.post("/payment/demo/", payload),
  history: () => api.get("/payment/history/"),
  bookingHistory: () => api.get("/payment/bookings/history/")
};
