import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Home from "../app/page";

describe("US-08 Site Overview & Auth Validation", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders loading state initially and then displays site overview data", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          name: "Construction Site A",
          location: "Lahore, Pakistan",
          workers: 124,
          compliance: 94,
          violations: 8,
          cameras: 12,
          totalCameras: 14,
        },
      ],
    } as Response);

    render(<Home />);
    expect(screen.getByText(/Loading site overview data/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Lahore, Pakistan")).toBeInTheDocument();
      expect(screen.getByText("124")).toBeInTheDocument();
    });
  });

  it("renders error state when backend fetch fails", async () => {
    global.fetch = vi.fn().mockRejectedValueOnce(new Error("Network failure"));

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText(/Unable to load site data/i)).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Retry Connection/i })).toBeInTheDocument();
    });
  });

  it("renders empty state when zero sites are returned", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(<Home />);

    await waitFor(() => {
      expect(screen.getByText(/No construction sites found/i)).toBeInTheDocument();
    });
  });

  it("validates email and password fields in the auth modal", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(<Home />);
    await waitFor(() => expect(screen.getByText(/No construction sites found/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole("button", { name: /Account \/ Login/i }));

    // Invalid email check
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "invalid-email" } });
    fireEvent.change(screen.getByLabelText(/Password/i), { target: { value: "123" } });
    fireEvent.submit(screen.getByRole("button", { name: /^Login$/i }).closest("form")!);

    expect(await screen.findByText(/Please enter a valid email address/i)).toBeInTheDocument();

    // Short password check
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: "aimen@safesite.ai" } });
    fireEvent.submit(screen.getByRole("button", { name: /^Login$/i }).closest("form")!);

    expect(await screen.findByText(/Password must be at least 6 characters long/i)).toBeInTheDocument();
  });
});
