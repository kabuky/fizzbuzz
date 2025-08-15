import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi } from "vitest";
import '@testing-library/jest-dom';
import GameDetail from "@/components/GameDetail";
import { MemoryRouter, Route, Routes } from "react-router-dom";

describe("GameDetail", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("loads and displays game details", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: "1",
        name: "FizzBuzz",
        author: "Alice",
        rules: [{ divisor: 3, word: "Fizz" }],
      }),
    });

    render(
      <MemoryRouter initialEntries={["/games/1"]}>
        <Routes>
          <Route path="/games/:gameId" element={<GameDetail />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });
  });

  it("shows error if fetch fails", async () => {
    (fetch as any).mockResolvedValueOnce({ ok: false, json: async () => ({}) });

    render(
      <MemoryRouter initialEntries={["/games/1"]}>
        <Routes>
          <Route path="/games/:gameId" element={<GameDetail />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });

  it("submits duration and navigates on success", async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: "1",
          name: "FizzBuzz",
          author: "Alice",
          rules: [],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          randomNumber: 42,
          message: "",
        }),
      });

    render(
      <MemoryRouter initialEntries={["/games/1"]}>
        <Routes>
          <Route path="/games/:gameId" element={<GameDetail />} />
          <Route path="/games/1/play" element={<p>Play page</p>} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/duration/i), { target: { value: "5" } });
    fireEvent.click(screen.getByText(/start game/i));

    await waitFor(() => {
      expect(screen.getByText(/Play page/)).toBeInTheDocument();
    });
  });
});