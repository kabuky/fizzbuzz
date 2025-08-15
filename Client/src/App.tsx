import './App.css'
import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import CreateGamePage from './pages/CreateGamePage'
import GamePage from './pages/GamePage'
import NotFoundPage from './pages/NotFoundPage'
import Nav from './components/Nav'
import GamesPage from './pages/GamesPage'
import GamePlayPage from './pages/GamePlayPage'
import GameResultPage from './pages/GameResultPage'

function App() {
  return (
    <>
    
    <Nav />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/create" element={<CreateGamePage />} />
      <Route path="/games" element={<GamesPage />} />
      <Route path="/games/:gameId" element={<GamePage />} />
      <Route path="/games/:gameId/play" element={<GamePlayPage />} />
      <Route path="/games/:gameId/result" element={<GameResultPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </>
    
  )
}

export default App
