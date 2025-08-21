import { AIInsights } from '@/components/dashboard/ai-insights';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AssistantPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-muted-foreground">Get personalized insights and recommendations.</p>
      </div>
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Habit Analysis</CardTitle>
          <CardDescription>
            Use our AI-powered tools to analyze your habit patterns and receive smart recommendations to help you stay on track.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AIInsights />
        </CardContent>
      </Card>
    </div>
  );
}
