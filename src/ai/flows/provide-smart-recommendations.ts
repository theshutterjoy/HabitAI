'use server';
/**
 * @fileOverview This file defines a Genkit flow for providing smart, behavior-based notifications and recommendations to users.
 *
 * The flow analyzes user data, detects behavioral patterns, and offers personalized habit insights and recommendations.
 *
 * @module src/ai/flows/provide-smart-recommendations
 *
 * @exports provideSmartRecommendations - A function that initiates the smart recommendation process.
 * @exports SmartRecommendationsInput - The input type for the provideSmartRecommendations function.
 * @exports SmartRecommendationsOutput - The return type for the provideSmartRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartRecommendationsInputSchema = z.object({
  userId: z.string().describe('The ID of the user to provide recommendations for.'),
  recentHabitData: z.string().describe('JSON string of the recent habit tracking data for the user.'),
  userPreferences: z.string().describe('JSON string of user preferences related to habits and notifications.'),
});
export type SmartRecommendationsInput = z.infer<typeof SmartRecommendationsInputSchema>;

const SmartRecommendationsOutputSchema = z.object({
  recommendation: z.string().describe('A personalized recommendation for the user based on their behavior.'),
  notificationMessage: z.string().describe('A smart notification message to encourage the user.'),
});
export type SmartRecommendationsOutput = z.infer<typeof SmartRecommendationsOutputSchema>;

export async function provideSmartRecommendations(input: SmartRecommendationsInput): Promise<SmartRecommendationsOutput> {
  return provideSmartRecommendationsFlow(input);
}

const provideSmartRecommendationsPrompt = ai.definePrompt({
  name: 'provideSmartRecommendationsPrompt',
  input: {schema: SmartRecommendationsInputSchema},
  output: {schema: SmartRecommendationsOutputSchema},
  prompt: `You are an AI assistant designed to provide smart recommendations and notifications to users to help them stick to their habit goals.

  Analyze the following user data and preferences to generate a personalized recommendation and a notification message.

  User ID: {{{userId}}}
  Recent Habit Data: {{{recentHabitData}}}
  User Preferences: {{{userPreferences}}}

  Recommendation: Provide a concise and actionable recommendation based on the user's recent habit data and preferences. The recommendation should be specific and relevant to the user's goals.
  Notification Message: Craft a smart notification message that encourages the user to take action and stay on track. The message should be personalized and consider the user's current behavior patterns. Focus on positive reinforcement and motivation.

  Output should be in a single turn format.
  `,
});

const provideSmartRecommendationsFlow = ai.defineFlow(
  {
    name: 'provideSmartRecommendationsFlow',
    inputSchema: SmartRecommendationsInputSchema,
    outputSchema: SmartRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await provideSmartRecommendationsPrompt(input);
    return output!;
  }
);
