import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react'
import type { Game } from '@/types/Game';

const apiUrl = import.meta.env.VITE_API_URL;

const ListGames = () => {
    const [games, setGames] = useState<Game[]>([]);
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
      const fetchGames = async () => {
        try {
          const res = await fetch(`${apiUrl}/api/games`)
          if (!res.ok) throw new Error('Game not found')
          const data: Game[] = await res.json()
          setGames(data)
        } catch (err) {
          setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
          setLoading(false)
        }
      }
  
      fetchGames()
    }, []);

    if (loading) return <p>Loading game...</p>

    if (error) return <p>Error: {error}</p>

    if (games?.length === 0) return <p>Game not found</p>

    return (
      <div>
        <h2>List of games</h2>
        <ul>
          {games?.map((game) => (
            <li key={game.id}>
              <Link to={`/games/${game.id}`}>{game.name}</Link> by {game.author}
            </li>
          ))}
        </ul>
      </div>
    )
};

export default ListGames;

