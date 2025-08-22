
'use client';

import { Card } from '@/components/ui/card';
import type { DailyProgressRecord } from '@/lib/types';
import { cn } from '@/lib/utils';
import { format, formatISO, parseISO } from 'date-fns';

interface DailyProgressProps {
  percentage: number;
  history: DailyProgressRecord[];
  onDayClick: (date: string) => void;
  isGuest: boolean;
}

const StreakGrid = ({ history, onDayClick }: { history: DailyProgressRecord[], onDayClick: (date: string) => void, isGuest: boolean }) => {
  const today = new Date();
  const days = Array.from({ length: 84 }, (_, i) => {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    return date;
  }).reverse();
  
  const historyMap = new Map(history.map(record => [
      formatISO(parseISO(record.date), { representation: 'date' }), 
      record.completionPercentage
  ]));

  return (
    <div className="grid grid-cols-12 grid-rows-7 gap-1.5 overflow-x-auto md:overflow-visible">
      {days.map((day) => {
        const dateString = formatISO(day, { representation: 'date' });
        const completionPercentage = historyMap.get(dateString);
        
        let dotClass = 'bg-muted/50'; // Default: Empty state
        if (completionPercentage !== undefined) {
          if (completionPercentage >= 100) {
            dotClass = 'bg-primary'; // Full completion
          } else if (completionPercentage > 0) {
            dotClass = 'bg-primary/50'; // Partial completion
          }
        }
        
        return (
          <button 
            key={dateString} 
            className={cn('w-3 h-3 rounded-sm transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-ring', dotClass)}
            onClick={() => onDayClick(dateString)}
            aria-label={`View habits for ${day.toLocaleDateString()}`}
          />
        );
      })}
    </div>
  );
};

export function DailyProgress({ percentage, history, onDayClick, isGuest }: DailyProgressProps) {
  return (
    <Card className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-3 items-center">
        <div className="md:col-span-1 p-6 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-primary">{Math.round(percentage)}%</div>
          <p className="text-muted-foreground mt-1">Today's Completion</p>
        </div>
        <div className="md:col-span-2 p-6 border-t md:border-t-0 md:border-l overflow-hidden">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Activity</h3>
          <StreakGrid history={history} onDayClick={onDayClick} isGuest={isGuest} />
        </div>
      </div>
    </Card>
  );
}
