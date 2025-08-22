
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { DailyProgressRecord } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, Circle } from "lucide-react";
import { parseISO, format } from "date-fns";

interface HabitHistoryDialogProps {
  record: DailyProgressRecord | null;
  onOpenChange: (open: boolean) => void;
  isGuest: boolean;
}

function HabitHistoryItem({ name, isComplete }: { name: string, isComplete: boolean }) {
    return (
        <div className="flex items-center justify-between py-2 border-b last:border-b-0">
            <span className="font-medium">{name}</span>
            {isComplete ? (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
            ) : (
                <Circle className="h-5 w-5 text-muted-foreground" />
            )}
        </div>
    )
}

export function HabitHistoryDialog({ record, onOpenChange, isGuest }: HabitHistoryDialogProps) {
  const isOpen = record !== null;

  const getHabitsForDay = () => {
    if (!record?.completed_habits) return [];
    return Object.values(record.completed_habits);
  }

  const habitsForSelectedDay = getHabitsForDay();
  
  const getDisplayDate = () => {
    if (!record) return '';
    const date = parseISO(record.date);
    // Add time zone info to prevent date from shifting
    const adjustedDate = new Date(date.valueOf() + date.getTimezoneOffset() * 60 * 1000);
    return format(adjustedDate, 'MMMM d, yyyy');
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Habits for {getDisplayDate()}
          </DialogTitle>
          <DialogDescription>
            A snapshot of your habits on this day. This view is read-only.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-72 mt-4 pr-4">
            <div className="space-y-2">
                {habitsForSelectedDay.length > 0 ? (
                    habitsForSelectedDay.map((habit, index) => (
                        <HabitHistoryItem 
                            key={index} 
                            name={habit.name}
                            isComplete={habit.currentValue >= (habit.goal ?? 1)}
                        />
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

    