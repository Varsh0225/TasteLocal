import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { bookingService } from "../services/bookingService";
import { getApiError } from "../services/api";
import { useToast } from "./ToastContext";
import { useAuth } from "./AuthContext";

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await bookingService.list();
      setBookings(data);
    } catch (error) {
      showToast(getApiError(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (payload) => {
    try {
      const { data } = await bookingService.create(payload);
      setBookings((items) => [data, ...items]);
      showToast("Booking request sent.");
      return data;
    } catch (error) {
      showToast(getApiError(error), "error");
      throw error;
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const { data } = await bookingService.updateStatus(id, status);
      setBookings((items) => items.map((item) => (item.id === id ? data : item)));
      showToast(`Booking ${status.toLowerCase()}.`);
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  const value = useMemo(
    () => ({ bookings, loading, loadBookings, createBooking, updateStatus }),
    [bookings, loading]
  );

  useEffect(() => {
    if (!isAuthenticated) setBookings([]);
  }, [isAuthenticated]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export const useBookings = () => useContext(BookingContext);
