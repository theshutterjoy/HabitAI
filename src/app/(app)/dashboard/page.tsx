import { generateHabitTip } from '@/ai/flows/generate-habit-tip';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { habits, weeklyProgressData } from '@/lib/placeholder-data';
import { Lightbulb } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { tip } = await generateHabitTip();

  return (
    <div className="grid gap-6 md:gap-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome, Alex</h1>
          <p className="text-muted-foreground flex items-center gap-2 mt-1">
            <Lightbulb className="w-4 h-4 text-accent" />
            <span>{tip}</span>
          </p>
        </div>
        <AddHabitSheet />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {habits.map((habit) => (
          <HabitCard key={habit.id} habit={habit} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Weekly Consistency</CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressChart data={weeklyProgressData} />
          </CardContent>
        </Card>
        <AIInsights />
      </div>
    </div>
  );
}
