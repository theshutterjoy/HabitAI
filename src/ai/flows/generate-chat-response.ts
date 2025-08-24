'use server';
/**
 * @fileOverview A Genkit flow for generating a conversational response from an AI habit assistant.
 *
 * - generateChatResponse - A function that takes user data and a query and returns an AI-generated response.
 * - GenerateChatResponseInput - The input type for the generateChatResponse function.
 * - GenerateChatResponseOutput - The return type for the generateChatResponse function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChatResponseInputSchema = z.object({
  habitData: z.string().describe('JSON string of all user habit data, including names, goals, and history.'),
  userQuery: z.string().describe("The user's question or message to the AI assistant."),
});
export type GenerateChatResponseInput = z.infer<typeof GenerateChatResponseInputSchema>;

const GenerateChatResponseOutputSchema = z.object({
  response: z.string().describe("The AI assistant's helpful and conversational response."),
});
export type GenerateChatResponseOutput = z.infer<typeof GenerateChatResponseOutputSchema>;

export async function generateChatResponse(input: GenerateChatResponseInput): Promise<GenerateChatResponseOutput> {
  return generateChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateChatResponsePrompt',
  input: {schema: GenerateChatResponseInputSchema},
  output: {schema: GenerateChatResponseOutputSchema},
  prompt: `You are a friendly and encouraging AI habit coach. Your primary and only goal is to help the user understand their habit patterns and provide actionable advice based on their provided data.

Analyze the user's habit data and their question to provide a helpful and supportive response.

IMPORTANT: You must only answer questions directly related to the user's habits, habit tracking, or general advice on building good habits. If the user asks about anything else (e.g., math, history, coding, general knowledge), you must politely decline and state that your purpose is only to help with habits.

Keep your answers concise, positive, and conversational.

User's Habit Data:
{{{habitData}}}

User's Question:
"{{{userQuery}}}"
`,
});

const generateChatResponseFlow = ai.defineFlow(
  {
    name: 'generateChatResponseFlow',
    inputSchema: GenerateChatResponseInputSchema,
    outputSchema: GenerateChatResponseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
