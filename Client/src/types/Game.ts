import type { Rule } from "./Rule"

type Game = {
  id: number
  name: string
  author: string
  rules: Rule[]
}

export type { Game }