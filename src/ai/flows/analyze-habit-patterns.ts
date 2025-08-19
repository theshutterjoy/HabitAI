'use server';

/**
 * @fileOverview AI agent to analyze habit patterns and provide personalized insights.
 *
 * - analyzeHabitPatterns - Analyzes habit data and returns personalized insights.
 * - AnalyzeHabitPatternsInput - The input type for the analyzeHabitPatterns function.
 * - AnalyzeHabitPatternsOutput - The return type for the analyzeHabitPatterns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeHabitPatternsInputSchema = z.object({
  userId: z.string().describe('The ID of the user whose habits are being analyzed.'),
  habitData: z.string().describe('JSON string of user habit data, including habit name, timestamps, and completion status.'),
  wearableData: z.string().describe('JSON string of user wearable device data, including metrics like sleep, activity, and heart rate.'),
});
export type AnalyzeHabitPatternsInput = z.infer<
  typeof AnalyzeHabitPatternsInputSchema
>;

const AnalyzeHabitPatternsOutputSchema = z.object({
  insights: z.string().describe('Personalized insights based on the analyzed habit and wearable data.'),
  recommendations: z
    .string()
    .describe('Adaptive, behavior-based recommendations for habit improvement.'),
});
export type AnalyzeHabitPatternsOutput = z.infer<
  typeof AnalyzeHabitPatternsOutputSchema
>;

export async function analyzeHabitPatterns(
  input: AnalyzeHabitPatternsInput
): Promise<AnalyzeHabitPatternsOutput> {
  return analyzeHabitPatternsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeHabitPatternsPrompt',
  input: {schema: AnalyzeHabitPatternsInputSchema},
  output: {schema: AnalyzeHabitPatternsOutputSchema},
  prompt: `You are an AI-powered habit analysis assistant. Analyze the user's habit data and wearable data to identify patterns and provide personalized insights and recommendations.

User ID: {{{userId}}}

Habit Data: {{{habitData}}}

Wearable Data: {{{wearableData}}}

Based on this data, provide personalized insights into the user's habits and suggest recommendations for improvement. Focus on actionable advice based on detected behavioral patterns.

Ensure the insights and recommendations are clear, concise, and directly related to the provided data.
`,
});

const analyzeHabitPatternsFlow = ai.defineFlow(
  {
    name: 'analyzeHabitPatternsFlow',
    inputSchema: AnalyzeHabitPatternsInputSchema,
    outputSchema: AnalyzeHabitPatternsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
