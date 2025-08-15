import { z } from 'zod';
import { gameRuleSchema } from './GameRuleSchema';

export const createGameSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, 'Name is required.')
        .max(100, 'Maximum 100 characters allowed.'),
    author: z
        .string()
        .trim()
        .min(1, 'Author is required.')
        .max(100, 'Maximum 100 characters allowed.'),
    rules: z
    .array(gameRuleSchema)
});

export type CreateGameSchema = z.infer<typeof createGameSchema>;