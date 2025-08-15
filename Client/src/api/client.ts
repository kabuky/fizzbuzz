const apiUrl = import.meta.env.VITE_API_URL;

export async function fetchGames() {
    const res = await fetch(`${apiUrl}/api/games`);
    return res.json();
  }