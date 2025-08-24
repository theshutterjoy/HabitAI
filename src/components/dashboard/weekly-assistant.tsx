
'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateChatResponse } from '@/ai/flows/generate-chat-response';
import { generateSpeech } from '@/ai/flows/generate-speech';
import type { Habit, DailyProgressRecord } from '@/lib/types';
import { Sparkles, Send, Bot, User, Loader2, Mic, MicOff } from 'lucide-react';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';

interface WeeklyAssistantProps {
  habits: Habit[];
  history: DailyProgressRecord[];
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function WeeklyAssistant({ habits, history }: WeeklyAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const {
    isRecording,
    startRecording,
    stopRecording,
    text,
  } = useSpeechRecognition({
    onStop: (transcribedText) => {
        if(transcribedText) {
            setInput(transcribedText);
            submitQuery(transcribedText);
        }
    },
  });

  useEffect(() => {
    setInput(text);
  }, [text]);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const submitQuery = async (query: string) => {
    if (!query.trim()) return;
    
    const userMessage: Message = { role: 'user', content: query };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const habitData = JSON.stringify({ habits, history });
      const chatResponsePromise = generateChatResponse({
        habitData,
        userQuery: query,
      });

      // Wait for the text response first to display it
      const chatResult = await chatResponsePromise;
      const assistantMessage: Message = {
        role: 'assistant',
        content: chatResult.response,
      };
      setMessages(prev => [...prev, assistantMessage]);

      // Generate speech in parallel
      const speechResult = await generateSpeech(chatResult.response);

      if (speechResult.media) {
          const audio = new Audio(speechResult.media);
          setAudioPlayer(audio);
          await audio.play();
      }

    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "Sorry, I'm having trouble connecting right now. Please try again later.",
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    submitQuery(input);
  };
  
  const handleMicClick = () => {
    if (isRecording) {
      stopRecording();
      if(audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    } else {
      startRecording();
    }
  };

  return (
    <div className="space-y-4">
        <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Chat with HabitAI</h3>
        </div>
        <p className="text-sm text-muted-foreground">
            Ask about your weekly performance, get insights, or seek advice on how to improve. Click the mic to use your voice.
        </p>
      
      <div className="border rounded-lg p-4 space-y-4">
        <ScrollArea className="h-48 pr-4" ref={scrollAreaRef}>
          <div className="space-y-4">
            {messages.length === 0 && (
                 <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
                    Your conversation will appear here.
                </div>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-lg p-3 text-sm ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  {message.content}
                </div>
                 {message.role === 'user' && (
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
                 <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Bot className="h-5 w-5 text-primary" />
                    </div>
                     <div className="bg-muted rounded-lg p-3 flex items-center">
                        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isRecording ? "Listening..." : "Ask your AI assistant..."}
            disabled={isLoading || isRecording}
          />
          <Button type="button" size="icon" onClick={handleMicClick} variant={isRecording ? 'destructive' : 'outline'}>
            {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span className="sr-only">{isRecording ? 'Stop listening' : 'Listen'}</span>
          </Button>
          <Button type="submit" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
