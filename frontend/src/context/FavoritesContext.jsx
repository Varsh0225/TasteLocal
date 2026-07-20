import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { favoriteService } from "../services/favoriteService";
import { getApiError } from "../services/api";
import { useToast } from "./ToastContext";
import { useAuth } from "./AuthContext";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { isAuthenticated, role } = useAuth();

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const { data } = await favoriteService.list();
      setFavorites(data);
    } catch (error) {
      showToast(getApiError(error), "error");
    } finally {
      setLoading(false);
    }
  };

  const addFavorite = async (listingId) => {
    try {
      const { data } = await favoriteService.create(listingId);
      setFavorites((items) => (items.some((item) => item.listing?.id === data.listing?.id) ? items : [data, ...items]));
      showToast("Saved to favorites.");
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  const toggleFavorite = async (listingId) => {
    const existing = favorites.find((item) => item.listing?.id === listingId);
    if (existing) {
      await removeFavorite(existing.id);
      return false;
    }
    await addFavorite(listingId);
    return true;
  };

  useEffect(() => {
    if (!isAuthenticated || role !== "TOURIST") {
      setFavorites([]);
    }
  }, [isAuthenticated, role]);

  const removeFavorite = async (favoriteId) => {
    try {
      await favoriteService.remove(favoriteId);
      setFavorites((items) => items.filter((item) => item.id !== favoriteId));
      showToast("Removed from favorites.");
    } catch (error) {
      showToast(getApiError(error), "error");
    }
  };

  const value = useMemo(
    () => ({ favorites, loading, loadFavorites, addFavorite, removeFavorite, toggleFavorite }),
    [favorites, loading]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export const useFavorites = () => useContext(FavoritesContext);
