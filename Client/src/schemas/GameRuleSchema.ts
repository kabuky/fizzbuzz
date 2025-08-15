import { z } from 'zod';

export const gameRuleSchema = z.object({
    divisor: z
        .number()
        .min(1, 'Divisor is required.')
        .max(100, 'Maximum 100 characters allowed.'),
    word: z
        .string()
        .trim()
        .min(1, 'Word is required.')
        .max(100, 'Maximum 100 characters allowed.'),
});

export type GameRuleSchema = z.infer<typeof gameRuleSchema>;