import { api } from "./api";

const responseCache = new Map();
const inFlight = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const stableKey = (method, url, payload = {}) => `${method}:${url}:${JSON.stringify(payload, Object.keys(payload).sort())}`;

const cachedRequest = (key, request, ttl = CACHE_TTL_MS) => {
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.createdAt < ttl) {
    return Promise.resolve(cached.response);
  }
  if (inFlight.has(key)) {
    return inFlight.get(key);
  }
  const pending = request()
    .then((response) => {
      responseCache.set(key, { response, createdAt: Date.now() });
      return response;
    })
    .finally(() => inFlight.delete(key));
  inFlight.set(key, pending);
  return pending;
};

export const integrationService = {
  nearby: (latitude, longitude, radius) => {
    const params = { latitude, longitude, radius };
    return cachedRequest(stableKey("get", "/maps/nearby/", params), () => api.get("/maps/nearby/", { params }));
  },
  distance: (latitude, longitude, listingId) => {
    const params = { latitude, longitude, listing_id: listingId };
    return cachedRequest(stableKey("get", "/maps/distance/", params), () => api.get("/maps/distance/", { params }));
  },
  recommendations: (payload) => cachedRequest(stableKey("post", "/ai/recommendations/", payload), () => api.post("/ai/recommendations/", payload)),
  itinerary: (payload) => cachedRequest(stableKey("post", "/ai/itinerary/", payload), () => api.post("/ai/itinerary/", payload)),
  chat: (payload) => cachedRequest(stableKey("post", "/ai/chat/", payload), () => api.post("/ai/chat/", payload), 60 * 1000),
  contact: (payload) => api.post("/integrations/hubspot/contact/", payload),
  leads: () => api.get("/crm/leads/"),
  syncHubSpot: (payload = {}) => api.post("/crm/hubspot-sync/", payload)
};
