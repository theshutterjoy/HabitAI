
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { DailyProgressRecord, Habit, DayOfWeek } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle } from "lucide-react";

interface HabitHistoryDialogProps {
  record: DailyProgressRecord | null;
  onOpenChange: (open: boolean) => void;
}

function HabitHistoryItem({ habit }: { habit: Habit }) {
    const goal = habit.goal ?? 1;
    const isComplete = habit.currentValue >= goal;

    return (
        <div className="flex items-center justify-between py-2 border-b last:border-b-0">
            <span className="font-medium">{habit.name}</span>
            {isComplete ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : (
                <XCircle className="h-5 w-5 text-red-500" />
            )}
        </div>
    )
}

export function HabitHistoryDialog({ record, onOpenChange }: HabitHistoryDialogProps) {
  const isOpen = record !== null;

  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const selectedDay = record ? dayMap[new Date(record.date).getDay()] : undefined;
  
  const habitsForSelectedDay = (record?.habits ?? []).filter(h => 
    h.frequency === 'daily' || 
    (h.frequency === 'weekly' && h.daysOfWeek?.includes(selectedDay!))
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Habits for {record ? new Date(record.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}
          </DialogTitle>
          <DialogDescription>
            A snapshot of your habits on this day. This view is read-only.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-72 mt-4 pr-4">
            <div className="space-y-2">
                {habitsForSelectedDay.length > 0 ? (
                    habitsForSelectedDay.map(habit => (
                        <HabitHistoryItem key={habit.id} habit={habit} />
                    ))
                ) : (
                    <p className="text-muted-foreground text-center py-4">No habits were scheduled for this day.</p>
                )}
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
