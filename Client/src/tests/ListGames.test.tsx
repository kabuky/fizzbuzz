import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor, } from '@testing-library/react';
import { vi } from "vitest";
import '@testing-library/jest-dom';
import ListGames from "@/components/ListGames";
import { MemoryRouter } from "react-router-dom";

describe("ListGames", () => {
    beforeEach(() => {
      vi.stubGlobal("fetch", vi.fn());
    });
  
    afterEach(() => {
      vi.resetAllMocks();
    });
  
    it("renders games from API", async () => {
      (fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: "1", name: "Game1", author: "Alice" },
          { id: "2", name: "Game2", author: "Bob" }
        ],
      });
  
      render(
        <MemoryRouter>
          <ListGames />
        </MemoryRouter>
      );
  
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
  
      await waitFor(() => {
        expect(screen.getByText("Game1")).toBeInTheDocument();
        expect(screen.getByText("Game2")).toBeInTheDocument();
      });
    });
  
    it("shows error on failed fetch", async () => {
      (fetch as any).mockResolvedValueOnce({ ok: false });
  
      render(
        <MemoryRouter>
          <ListGames />
        </MemoryRouter>
      );
  
      await waitFor(() => {
        expect(screen.getByText(/error/i)).toBeInTheDocument();
      });
    });
  });