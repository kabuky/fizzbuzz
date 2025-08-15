import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { Game } from '@/types/Game';
import type { Answer } from '@/types/Answer';

const apiUrl = import.meta.env.VITE_API_URL;

const GameDetail = () => {
  const { gameId } = useParams();
  const navigate = useNavigate()

  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [duration, setDuration] = useState<number | null>(null)

  useEffect(() => {
    const fetchGame = async () => {
      try {
        const res = await fetch(`${apiUrl}/api/games/${gameId}`)
        if (!res.ok) throw new Error('Game not found')
        const data: Game = await res.json()
        setGame(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false)
      }
    }

    fetchGame()
  }, [gameId]);

  const handleSubmit = async () => {
    if (!duration || duration <= 0) {
      setError('Please enter a valid duration greater than 0')
      return
    }

    try {
      const res = await fetch(`${apiUrl}/api/games/${gameId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration: duration })
      })

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Error starting game')
        return
      }
      var answer = data as Answer;

      if (data.randomNumber) {
        navigate(`/games/${gameId}/play`, {
          state: { answer }
        })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error starting game');
    }
  }

  if (loading) return <p>Loading game...</p>

  if (error) return <p>Error: {error}</p>

  if (!game) return <p>Game not found</p>

  return (
    <div>
      <h1>{game?.name} by {game?.author}</h1>

      <h3>Rules:</h3>
      <ul>
        {game?.rules.map((rule, i) => (
          <li key={i}>If divisible by {rule.divisor}, say "{rule.word}"</li>
        ))}
      </ul>

      <div style={{ marginTop: '2rem' }}>
        <h2>Game duration</h2>
        <label htmlFor="duration">Enter duration:</label>
        <input
          id="duration"
          type='number'
          value={duration ?? ''}
          onChange={e => setDuration(Number(e.target.value))}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />
        <button onClick={handleSubmit}>Start Game</button>
      </div>
    </div>
  )
};

export default GameDetail;