
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { DailyProgressRecord } from '@/lib/types';
import { cn } from '@/lib/utils';

interface DailyProgressProps {
  percentage: number;
  history: DailyProgressRecord[];
}

const StreakGrid = ({ history }: { history: DailyProgressRecord[] }) => {
  const today = new Date();
  const days = Array.from({ length: 84 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    return date;
  }).reverse();

  const historyMap = new Map(history.map(record => [new Date(record.date).toDateString(), record.completionPercentage]));

  return (
    <div className="grid grid-cols-12 grid-rows-7 gap-1.5">
      {days.map((day, index) => {
        const completion = historyMap.get(day.toDateString());
        const dayKey = day.toISOString().split('T')[0];
        
        let dotClass = 'bg-muted/50'; // Empty
        if (completion !== undefined) {
          if (completion >= 100) {
            dotClass = 'bg-primary'; // Full
          } else if (completion > 0) {
            dotClass = 'bg-primary/50'; // Half
          }
        }
        
        return <div key={dayKey} className={cn('w-3 h-3 rounded-sm', dotClass)} />;
      })}
    </div>
  );
};

export function DailyProgress({ percentage, history }: DailyProgressProps) {
  return (
    <Card className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 items-center">
        <div className="md:col-span-1 p-6 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-primary">{Math.round(percentage)}%</div>
          <p className="text-muted-foreground mt-1">Today's Completion</p>
        </div>
        <div className="md:col-span-2 p-6 border-t md:border-t-0 md:border-l">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Activity</h3>
          <StreakGrid history={history} />
        </div>
      </div>
    </Card>
  );
}
