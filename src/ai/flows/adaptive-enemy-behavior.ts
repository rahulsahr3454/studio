'use server';

/**
 * @fileOverview This file defines a Genkit flow for adaptive enemy behavior in a game. The flow dynamically adjusts enemy AI parameters based on player skill and game difficulty.
 *
 * @exports {
 *   adaptiveEnemyBehavior,
 *   AdaptiveEnemyBehaviorInput,
 *   AdaptiveEnemyBehaviorOutput,
 * }
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AdaptiveEnemyBehaviorInputSchema = z.object({
  playerSkillLevel: z
    .number()
    .describe('The player skill level, a higher value indicates higher skill.'),
  gameDifficulty: z
    .enum(['EASY', 'NORMAL', 'HARD'])
    .describe('The current game difficulty setting.'),
  enemyType: z.string().describe('The type of enemy, e.g., Goblin, Orc, Dragon.'),
});

export type AdaptiveEnemyBehaviorInput = z.infer<
  typeof AdaptiveEnemyBehaviorInputSchema
>;

const AdaptiveEnemyBehaviorOutputSchema = z.object({
  attackDamage: z.number().describe('The adjusted attack damage of the enemy.'),
  movementSpeed: z.number().describe('The adjusted movement speed of the enemy.'),
  attackFrequency: z
    .number()
    .describe('The adjusted attack frequency of the enemy.'),
});

export type AdaptiveEnemyBehaviorOutput = z.infer<
  typeof AdaptiveEnemyBehaviorOutputSchema
>;

export async function adaptiveEnemyBehavior(
  input: AdaptiveEnemyBehaviorInput
): Promise<AdaptiveEnemyBehaviorOutput> {
  return adaptiveEnemyBehaviorFlow(input);
}

const adaptiveEnemyBehaviorPrompt = ai.definePrompt({
  name: 'adaptiveEnemyBehaviorPrompt',
  input: {schema: AdaptiveEnemyBehaviorInputSchema},
  output: {schema: AdaptiveEnemyBehaviorOutputSchema},
  prompt: `You are an expert game AI designer tasked with adjusting enemy behavior based on the player's skill level and the game's difficulty.

    Given the following information, determine the optimal attackDamage, movementSpeed, and attackFrequency for the enemy.

    Player Skill Level: {{{playerSkillLevel}}}
    Game Difficulty: {{{gameDifficulty}}}
    Enemy Type: {{{enemyType}}}

    Consider the following guidelines:

    - Higher player skill levels should result in more challenging enemy parameters.
    - Higher game difficulties should also result in more challenging enemy parameters.
    - Ensure that the enemy parameters are appropriate for the enemy type.

    Provide the adjusted values for attackDamage, movementSpeed, and attackFrequency.
    Attack Damage:
    Movement Speed:
    Attack Frequency:`,
});

const adaptiveEnemyBehaviorFlow = ai.defineFlow(
  {
    name: 'adaptiveEnemyBehaviorFlow',
    inputSchema: AdaptiveEnemyBehaviorInputSchema,
    outputSchema: AdaptiveEnemyBehaviorOutputSchema,
  },
  async input => {
    const {output} = await adaptiveEnemyBehaviorPrompt(input);
    return output!;
  }
);
