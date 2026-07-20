import { api } from "./api";

export const authService = {
  register: (payload) => api.post("/auth/register/", payload),
  login: (payload) => api.post("/auth/login/", payload),
  googleLogin: (idToken) => api.post("/auth/google/", { id_token: idToken }),
  logout: (refresh) => api.post("/auth/logout/", { refresh }),
  profile: () => api.get("/auth/profile/")
};
