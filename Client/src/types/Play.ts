import type { Game } from "./Game"

type Play = {
    id: number
    duration: number
    totalCorrectAnswers: number
    totalWrongAnswers: number
    createdAt: string
    endedAt?: string
    game?: Game
  }
  
  export type { Play }