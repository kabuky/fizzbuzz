import type { Play } from "./Play"

type Answer = {
    id: number
    randomNumber: number
    answerText?: string
    play?: Play
  }
  
  export type { Answer }