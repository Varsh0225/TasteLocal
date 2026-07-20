import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { BookingProvider } from "./context/BookingContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import { ToastProvider } from "./context/ToastContext";

vi.mock("./services/authService", () => ({
  authService: {
    profile: vi.fn(() => Promise.reject(new Error("No token"))),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
    googleLogin: vi.fn()
  }
}));

vi.mock("./services/listingService", () => ({
  listingService: {
    list: vi.fn(() => Promise.resolve({ data: [] })),
    categories: vi.fn(() => Promise.resolve({ data: [] })),
    detail: vi.fn(() => Promise.resolve({ data: { id: 1, title: "Laksa", category: { name: "Street Food" }, price: "9.00", location: "Katong", description: "Local bowl." } }))
  }
}));

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <FavoritesProvider>
            <BookingProvider>
              <App />
            </BookingProvider>
          </FavoritesProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("TasteLocal frontend", () => {
  it("renders the public home experience", async () => {
    renderApp("/");
    expect(await screen.findByRole("heading", { name: "TasteLocal", level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Discover hawker classics/i)).toBeInTheDocument();
  });

  it("protects private routes for anonymous users", () => {
    renderApp("/favorites");
    expect(screen.getByRole("heading", { name: /log in/i })).toBeInTheDocument();
  });
});
