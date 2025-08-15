import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { vi } from "vitest";
import '@testing-library/jest-dom';
import GamePlay from "@/components/GamePlay";
import { MemoryRouter, Route, Routes } from "react-router-dom";

const mockGame = {
  id: "1",
  name: 'FizzBuzz',
  author: 'John',
  rules: [{ divisor: 3, word: 'Fizz' }],
};

const mockAnswer = { 
  id: 2, 
  randomNumber: 5, 
  play: { id: 10, duration: 60 } 
};

const mockNextAnswer = {
  id: 3,
  randomNumber: 9,
  play: { id: 10, duration: 60 }
};

describe("GamePlay", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it("loads and displays game details", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
      expect(screen.getByText(/If divisible by 3, say "Fizz"/)).toBeInTheDocument();
    });
  });

  it("shows error if fetch fails", async () => {
    (fetch as any).mockResolvedValueOnce({ ok: false, json: async () => ({}) });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });

  it("submits answer and updates number", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockNextAnswer,
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });

    const answerInput = screen.getByLabelText(/Your answer/i);
    const submitButton = screen.getByText(/Submit answer/i);

    fireEvent.change(answerInput, { target: { value: 'Fizz' } });
    fireEvent.click(submitButton);

    // Verify the fetch was called with correct parameters
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(fetch).toHaveBeenLastCalledWith(
        expect.stringContaining('/api/games/1/answer'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: 2, answerText: 'Fizz' })
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText(/Current number: 9/)).toBeInTheDocument();
    });

    // Verify input is cleared
    expect(answerInput).toHaveValue('');
  });

  it("submits answer on Enter key press", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockNextAnswer,
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });

    const answerInput = screen.getByLabelText(/Your answer/i);
    fireEvent.change(answerInput, { target: { value: 'Fizz' } });
    fireEvent.keyDown(answerInput, { key: 'Enter' });

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(screen.getByText(/Current number: 9/)).toBeInTheDocument();
    });
  });

  it("does not submit empty answer", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });

    const submitButton = screen.getByText(/Submit answer/i);
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    expect(screen.getByText(/Current number: 5/)).toBeInTheDocument();
  });

  it("handles submit answer error", async () => {
    (fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => mockGame,
    });

    (fetch as any).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Invalid answer' }),
    });

    render(
      <MemoryRouter initialEntries={[{
        pathname: "/games/1",
        state: { answer: mockAnswer }
        }]}>
        <Routes>
          <Route path="/games/:gameId" element={<GamePlay />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/FizzBuzz/)).toBeInTheDocument();
    });

    const answerInput = screen.getByLabelText(/Your answer/i);
    const submitButton = screen.getByText(/Submit answer/i);

    fireEvent.change(answerInput, { target: { value: 'Wrong' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(2);
    });

  });
});