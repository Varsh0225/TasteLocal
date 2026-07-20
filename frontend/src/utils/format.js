export const money = (value) =>
  new Intl.NumberFormat("en-SG", { style: "currency", currency: "SGD" }).format(Number(value || 0));

export const readableRole = (role) => {
  if (!role) return "Guest";
  return role.charAt(0) + role.slice(1).toLowerCase();
};

export const roleHomePath = (role) => {
  if (role === "ADMIN") return "/admin";
  if (role === "VENDOR") return "/vendor";
  return "/explore";
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");
export const PLACEHOLDER_FOOD_IMAGE =
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80";

export const normalizeImageUrl = (url) => {
  if (!url) return "";
  if (/^(https?:)?\/\//i.test(url) || url.startsWith("data:")) return url;
  return `${API_ORIGIN}/${url.replace(/^\/+/, "")}`;
};

export const listingImage = (listing) => {
  if (Array.isArray(listing?.images) && listing.images[0]) return normalizeImageUrl(listing.images[0]);
  return PLACEHOLDER_FOOD_IMAGE;
};
