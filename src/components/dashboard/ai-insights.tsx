'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { analyzeHabitPatterns, type AnalyzeHabitPatternsOutput } from '@/ai/flows/analyze-habit-patterns';
import { provideSmartRecommendations, type SmartRecommendationsOutput } from '@/ai/flows/provide-smart-recommendations';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

export function AIInsights() {
  const [analysis, setAnalysis] = useState<AnalyzeHabitPatternsOutput | null>(null);
  const [recommendation, setRecommendation] = useState<SmartRecommendationsOutput | null>(null);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isLoadingRecommendation, setIsLoadingRecommendation] = useState(false);

  const handleAnalyze = async () => {
    setIsLoadingAnalysis(true);
    setAnalysis(null);
    try {
      const result = await analyzeHabitPatterns({
        userId: 'demo-user-123',
        habitData: JSON.stringify({ completed: 5, goal: 8, history: [/*...*/] }),
        wearableData: JSON.stringify({ sleep: 7.5, activity: 'high' }),
      });
      setAnalysis(result);
    } catch (error) {
      console.error('Error analyzing habit patterns:', error);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const handleRecommend = async () => {
    setIsLoadingRecommendation(true);
    setRecommendation(null);
    try {
      const result = await provideSmartRecommendations({
        userId: 'demo-user-123',
        recentHabitData: JSON.stringify({ last_completed: 'yesterday' }),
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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-accent" />
          AI Assistant
        </CardTitle>
        <CardDescription>Get personalized insights and recommendations.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
      </CardContent>
    </Card>
  );
}
