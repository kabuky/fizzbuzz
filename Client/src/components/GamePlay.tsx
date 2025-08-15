
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import type { Game } from '@/types/Game';
import type { Answer } from '@/types/Answer';

const apiUrl = import.meta.env.VITE_API_URL;

const GamePlay = () => {
    const { gameId } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();

    const result = state;

    const [game, setGame] = useState<Game | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [number, setNumber] = useState<number | null>(null);
    const [duration, setDuration] = useState<number | null>(null);
    const [answer, setAnswer] = useState('');
    const [timeLeft, setTimeLeft] = useState(60);
    const [answerId, setAnswerId] = useState<number | null>(result.answer.id);

    const timerRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        const fetchGame = async () => {
            try {
                const res = await fetch(`${apiUrl}/api/games/${gameId}`)
                if (!res.ok) throw new Error('Game not found')
                const data = await res.json()
                setGame(data)
                setDuration(result.answer.play?.duration || 60);
                setTimeLeft(result.answer.play?.duration || 60);
                setNumber(result.answer.randomNumber);
            } catch (err: any) {
                setError(err.message || 'Error loading game')
            } finally {
                setLoading(false)
            }
        }

        fetchGame()
    }, [gameId]);

    useEffect(() => {
        if (!game) return

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!)

                    navigate(`/games/${gameId}/result`, {
                        state: { playId: result.answer.play?.id }
                    })
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => clearInterval(timerRef.current!)
    }, [game])

    const handleSubmit = async () => {
        if (!answer) return

        const res = await fetch(`${apiUrl}/api/games/${gameId}/answer`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: answerId, answerText: answer })
        })

        const next = await res.json() as Answer

        setAnswer('')
        setAnswerId(next.id)
        setNumber(next.randomNumber)
    }

    const handleEndGame = async () => {
        if (timerRef.current) clearInterval(timerRef.current)

        const res = await fetch(`${apiUrl}/api/games/${gameId}/plays/${result.answer.play?.id}/end`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ playId: result.answer.play?.id })
        })

        if (!res.ok) {
            setError('Error ending game')
            return
        }

        navigate(`/games/${gameId}/result`, {
            state: { playId: result.answer.play?.id }
        })
    }

    if (loading) return <p>Loading game...</p>
    if (error) return <p>Error: {error}</p>
    return (
        <div>
            <h1>{game?.name} by {game?.author}</h1>
            <p>Game Duration: {duration}s</p>
            <p>Time Left: {timeLeft}s</p>

            <h3>Rules:</h3>
            <ul>
                {game?.rules.map((rule, i) => (
                    <li key={i}>If divisible by {rule.divisor}, say "{rule.word}"</li>
                ))}
            </ul>

            <div style={{ marginTop: '2rem' }}>
                <h2>Current number: {number}</h2>
                <label htmlFor="answer">Your answer:</label>
                <input
                    id="answer"
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                    autoFocus
                />
                <div className='flex flex-col gap-4'>
                    <button onClick={handleSubmit}>Submit answer</button>
                    <button onClick={handleEndGame}>End Game</button>
                </div>
            </div>
        </div>
    )
}

export default GamePlay;