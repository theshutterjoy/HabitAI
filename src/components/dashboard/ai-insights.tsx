
'use client';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { analyzeHabitPatterns, type AnalyzeHabitPatternsOutput } from '@/ai/flows/analyze-habit-patterns';
import { provideSmartRecommendations, type SmartRecommendationsOutput } from '@/ai/flows/provide-smart-recommendations';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface CachedData<T> {
  timestamp: number;
  data: T;
}

export function AIInsights() {
  const [analysis, setAnalysis] = useState<AnalyzeHabitPatternsOutput | null>(null);
  const [recommendation, setRecommendation] = useState<SmartRecommendationsOutput | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isLoadingRecommendation, setIsLoadingRecommendation] = useState(false);

  useEffect(() => {
    // Load cached data on initial component mount
    const cachedAnalysis = getCachedData<AnalyzeHabitPatternsOutput>('ai_analysis');
    if (cachedAnalysis) {
      setAnalysis(cachedAnalysis);
    }
    const cachedRecommendation = getCachedData<SmartRecommendationsOutput>('ai_recommendation');
    if (cachedRecommendation) {
      setRecommendation(cachedRecommendation);
    }
  }, []);

  const setCachedData = <T,>(key: string, data: T) => {
    const cachedData: CachedData<T> = {
      timestamp: new Date().getTime(),
      data,
    };
    localStorage.setItem(key, JSON.stringify(cachedData));
  };

  const getCachedData = <T,>(key: string): T | null => {
    const cachedItem = localStorage.getItem(key);
    if (!cachedItem) return null;

    try {
      const { timestamp, data } = JSON.parse(cachedItem) as CachedData<T>;
      if (new Date().getTime() - timestamp < CACHE_DURATION) {
        return data;
      }
    } catch (error) {
      console.error('Failed to parse cached AI data:', error);
    }
    localStorage.removeItem(key);
    return null;
  };

  const handleAnalyze = async () => {
    const cached = getCachedData<AnalyzeHabitPatternsOutput>('ai_analysis');
    if (cached) {
      setAnalysis(cached);
      return;
    }

    setIsLoadingAnalysis(true);
    setAnalysis(null);
    try {
      // NOTE: Using placeholder data. In a real app, you'd fetch this for the logged-in user.
      const result = await analyzeHabitPatterns({
        userId: 'demo-user-123',
        habitData: JSON.stringify({ completed: 5, goal: 8, history: [/*...*/] }),
        wearableData: JSON.stringify({ sleep: 7.5, activity: 'high' }),
      });
      setAnalysis(result);
      setCachedData('ai_analysis', result);
    } catch (error) {
      console.error('Error analyzing habit patterns:', error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const handleRecommend = async () => {
    const cached = getCachedData<SmartRecommendationsOutput>('ai_recommendation');
    if (cached) {
      setRecommendation(cached);
      return;
    }

    setIsLoadingRecommendation(true);
    setRecommendation(null);
    try {
      // NOTE: Using placeholder data.
      const result = await provideSmartRecommendations({
        userId: 'demo-user-123',
        recentHabitData: JSON.stringify({ last_completed: 'yesterday' }),
        userPreferences: JSON.stringify({ notification_time: 'evening' }),
      });
      setRecommendation(result);
      setCachedData('ai_recommendation', result);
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
