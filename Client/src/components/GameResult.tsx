import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { Play } from '@/types/Play'
import type { Result } from '@/types/Result';

const apiUrl = import.meta.env.VITE_API_URL;

const GameResult = () => {
    const { gameId } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [play, setPlay] = useState<Play | null>(null);

    const result = state as Result;

    useEffect(() => {
        const fetchGame = async () => {
            try {
                const res = await fetch(`${apiUrl}/api/games/${gameId}/plays/${result?.playId}`);
                if (!res.ok) throw new Error('Game not found')
                const data = await res.json()
                setPlay(data)
            } catch (err: any) {
                setError(err.message || 'Error loading game result')
            } finally {
                setLoading(false)
            }
        }

        fetchGame()
    }, [gameId]);

    if (loading) {
        return <p>Loading game result...</p>
    }

    if (!play) {
        return (
            <div>
                <p>No game result available.</p>
                <button onClick={() => navigate('/')}>Go Home</button>
            </div>
        )
    }

    if (error) {
        return (
            <div>
                <p>Error: {error}</p>
                <button onClick={() => navigate('/')}>Go Home</button>
            </div>
        )
    }

    return (
        <div>
            <h1>Game Over! {play.game?.name}</h1>
            <p>✅ Correct Answers: {play?.totalCorrectAnswers}</p>
            <p>❌ Incorrect Answers: {play?.totalWrongAnswers}</p>

            <button onClick={() => navigate('/')}>Play Again</button>
        </div>
    )
};

export default GameResult;