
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
import { parseISO, parse } from "date-fns";

interface HabitHistoryDialogProps {
  record: DailyProgressRecord | null;
  onOpenChange: (open: boolean) => void;
  isGuest: boolean;
}

function HabitHistoryItem({ habit }: { habit: any }) {
    const isComplete = habit.completed || habit.currentValue >= (habit.goal ?? 1);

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

export function HabitHistoryDialog({ record, onOpenChange, isGuest }: HabitHistoryDialogProps) {
  const isOpen = record !== null;

  const getHabitsForDay = () => {
    if (!record) return [];
    if (isGuest) {
      return record.habits ?? [];
    }
    // For Supabase, completed_habits is a JSON object/array
    const habits = record.completed_habits;
    if (Array.isArray(habits)) {
        return habits;
    }
    if (typeof habits === 'object' && habits !== null) {
        // This case needs a more robust implementation if you store complex objects
        // For now, we assume it's not the primary format for history.
        return [];
    }
    return [];
  }

  const habitsForSelectedDay = getHabitsForDay();
  
  const getDisplayDate = () => {
    if (!record) return '';
    const date = isGuest ? parse(record.date, 'EEE MMM dd yyyy', new Date()) : parseISO(record.date);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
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
                        <HabitHistoryItem key={habit.id || index} habit={habit} />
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
