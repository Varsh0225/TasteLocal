import { api } from "./api";


export const hotelService = {
  list: (params = {}) => api.get("/hotels/", { params }),
  detail: (id) => api.get(`/hotels/${id}/`),
  rooms: (params = {}) => api.get("/rooms/", { params }),
  room: (id) => api.get(`/rooms/${id}/`),
  bookRoom: (payload) => api.post("/room-bookings/", payload),
  roomBookings: () => api.get("/room-bookings/"),
  updateRoomBookingStatus: (id, status) => api.patch(`/room-bookings/${id}/status/`, { status })
};
