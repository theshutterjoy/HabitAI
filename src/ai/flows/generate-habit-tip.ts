'use server';
/**
 * @fileOverview A Genkit flow for generating a random one-liner tip for building better habits.
 *
 * - generateHabitTip - A function that returns a random habit-building tip.
 * - GenerateHabitTipOutput - The return type for the generateHabitTip function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHabitTipOutputSchema = z.object({
  tip: z
    .string()
    .describe('A concise, one-liner tip for building better habits.'),
});
export type GenerateHabitTipOutput = z.infer<
  typeof GenerateHabitTipOutputSchema
>;

export async function generateHabitTip(): Promise<GenerateHabitTipOutput> {
  return generateHabitTipFlow();
}

const prompt = ai.definePrompt({
  name: 'generateHabitTipPrompt',
  output: {schema: GenerateHabitTipOutputSchema},
  prompt: `You are a helpful assistant. Generate a random, motivational one-liner tip for building better habits. The tip should be short, encouraging, and easy to understand.`,
});

const generateHabitTipFlow = ai.defineFlow(
  {
    name: 'generateHabitTipFlow',
    outputSchema: GenerateHabitTipOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
