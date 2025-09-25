'use server';

/**
 * @fileOverview AI tool to generate level layouts based on difficulty and level theming.
 *
 * - generateLevelLayout - A function that handles the level layout generation process.
 * - GenerateLevelLayoutInput - The input type for the generateLevelLayout function.
 * - GenerateLevelLayoutOutput - The return type for the generateLevelLayout function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLevelLayoutInputSchema = z.object({
  difficulty: z
    .enum(['easy', 'medium', 'hard'])
    .describe('The difficulty level of the level layout.'),
  theme: z.string().describe('The theme of the level layout.'),
});
export type GenerateLevelLayoutInput = z.infer<typeof GenerateLevelLayoutInputSchema>;

const GenerateLevelLayoutOutputSchema = z.object({
  layout: z.string().describe('The generated level layout.'),
});
export type GenerateLevelLayoutOutput = z.infer<typeof GenerateLevelLayoutOutputSchema>;

export async function generateLevelLayout(input: GenerateLevelLayoutInput): Promise<GenerateLevelLayoutOutput> {
  return generateLevelLayoutFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLevelLayoutPrompt',
  input: {schema: GenerateLevelLayoutInputSchema},
  output: {schema: GenerateLevelLayoutOutputSchema},
  prompt: `You are a game designer who specializes in creating level layouts for 2D platformer games like Mario.

You will generate a level layout based on the specified difficulty and theme.

Difficulty: {{{difficulty}}}
Theme: {{{theme}}}

Consider these general principles when generating the level layout. Easy should be short, few enemies, many powerups. Medium should be of medium length, some enemies, some powerups. Hard should be long, many enemies, few powerups.

Return a string representation of the level layout which can be parsed by the game engine. Use simple characters like '#' for ground, 'E' for enemies, 'P' for powerups, and spaces for empty areas.

Example of Easy Layout with a theme "forest":
####################
#       P          #
#  E               #
#      ######      #
#                 #
####################
`,
});

const generateLevelLayoutFlow = ai.defineFlow(
  {
    name: 'generateLevelLayoutFlow',
    inputSchema: GenerateLevelLayoutInputSchema,
    outputSchema: GenerateLevelLayoutOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
