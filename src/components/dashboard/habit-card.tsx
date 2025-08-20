
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Habit } from '@/lib/types';
import { Button } from '../ui/button';
import { GlassWater, BookOpen, Dumbbell, Leaf, MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';

interface HabitCardProps {
  habit: Habit;
  onToggleComplete: (habitId: string, isComplete: boolean) => void;
  onEdit: () => void;
  isTodayView?: boolean;
}

const iconMap: { [key: string]: LucideIcon } = {
  GlassWater,
  BookOpen,
  Dumbbell,
  Leaf,
};


export function HabitCard({ habit, onToggleComplete, onEdit, isTodayView = false }: HabitCardProps) {
  const goal = habit.goal ?? 1;
  const progress = Math.min((habit.currentValue / goal) * 100, 100);
  const Icon = iconMap[habit.icon] || Leaf;
  const isComplete = habit.currentValue >= goal;
  const isWeekly = habit.frequency === 'weekly';

  const formatDays = (days: string[] | undefined) => {
    if (!days || days.length === 0) return '';
    return days.map(day => day.charAt(0).toUpperCase() + day.slice(1)).join(', ');
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          {isTodayView ? (
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id={`complete-${habit.id}`} 
                  checked={isComplete}
                  onCheckedChange={(checked) => onToggleComplete(habit.id, !!checked)}
                />
                <Label htmlFor={`complete-${habit.id}`} className="text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  {habit.name}
                </Label>
              </div>
          ) : (
            <CardTitle className="text-base font-medium">{habit.name}</CardTitle>
          )}
           {isWeekly && habit.daysOfWeek && habit.daysOfWeek.length > 0 && (
            <p className="text-xs text-muted-foreground pt-1">
              Repeats on: {formatDays(habit.daysOfWeek)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5 text-muted-foreground" style={{ color: habit.color }} />
           <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">More options</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                Edit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        {habit.goal && habit.goal > 1 ? (
          <>
            <div className="text-2xl font-bold">
              {habit.currentValue} / {goal} <span className="text-sm text-muted-foreground">{habit.unit}</span>
            </div>
            <Progress value={progress} className="mt-2 h-2" style={{ '--indicator-color': habit.color } as React.CSSProperties} />
          </>
        ) : (
           isTodayView ? (
            <div className="text-sm font-medium text-muted-foreground h-7">
                {isComplete ? 'Completed' : 'Not completed'}
            </div>
           ) : <div className="h-7" /> // Keep space for non-today, non-goal habits
        )}
      </CardContent>
    </Card>
  );
}
