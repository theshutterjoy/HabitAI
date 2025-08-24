
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { analyzeHabitPatterns, type AnalyzeHabitPatternsOutput } from '@/ai/flows/analyze-habit-patterns';
import { provideSmartRecommendations, type SmartRecommendationsOutput } from '@/ai/flows/provide-smart-recommendations';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import type { Habit, DailyProgressRecord } from '@/lib/types';
import { auth } from '@/lib/firebase/client';

interface AIInsightsProps {
    habits: Habit[];
    history: DailyProgressRecord[];
}

export function AIInsights({ habits, history }: AIInsightsProps) {
  const [analysis, setAnalysis] = useState<AnalyzeHabitPatternsOutput | null>(null);
  const [recommendation, setRecommendation] = useState<SmartRecommendationsOutput | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isLoadingRecommendation, setIsLoadingRecommendation] = useState(false);
  
  const user = auth.currentUser;

  const handleAnalyze = async () => {
    if (!user) return;
    setIsLoadingAnalysis(true);
    setAnalysis(null);
    try {
      const result = await analyzeHabitPatterns({
        userId: user.uid,
        habitData: JSON.stringify(habits),
        wearableData: JSON.stringify(history), // Using history as a proxy for wearable data for now
      });
      setAnalysis(result);
    } catch (error) {
      console.error('Error analyzing habit patterns:', error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const handleRecommend = async () => {
    if (!user) return;
    setIsLoadingRecommendation(true);
    setRecommendation(null);
    try {
      const result = await provideSmartRecommendations({
        userId: user.uid,
        recentHabitData: JSON.stringify(history.slice(-7)), // Last 7 days
        userPreferences: JSON.stringify({ notification_time: 'evening' }),
      });
      setRecommendation(result);
    } catch (error) {
      console.error('Error getting recommendation:', error);
    } finally {
      setIsLoadingRecommendation(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Button onClick={handleAnalyze} disabled={isLoadingAnalysis} className="w-full">
          <Lightbulb className="mr-2 h-4 w-4" />
          Analyze My Patterns
        </Button>
        {isLoadingAnalysis && <Skeleton className="h-16 w-full" />}
        {analysis && (
          <div className="p-3 text-sm border rounded-md bg-muted/50">
            <p className="font-semibold">Insights:</p>
            <p>{analysis.insights}</p>
            <p className="mt-2 font-semibold">Recommendations:</p>
            <p>{analysis.recommendations}</p>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <Button onClick={handleRecommend} disabled={isLoadingRecommendation} className="w-full" variant="secondary">
          <Sparkles className="mr-2 h-4 w-4" />
          Get Smart Recommendation
        </Button>
        {isLoadingRecommendation && <Skeleton className="h-16 w-full" />}
        {recommendation && (
          <div className="p-3 text-sm border rounded-md bg-muted/50">
            <p className="font-semibold">Recommendation:</p>
            <p>{recommendation.recommendation}</p>
            <p className="mt-2 font-semibold">Notification Idea:</p>
            <p>{recommendation.notificationMessage}</p>
          </div>
        )}
      </div>
    </div>
  );
}
