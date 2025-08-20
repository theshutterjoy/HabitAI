
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Habit } from '@/lib/types';
import { Button } from '../ui/button';
import { GlassWater, BookOpen, Dumbbell, Leaf, MoreHorizontal, CheckCircle2, Apple, Bed, Bike } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '../ui/checkbox';
import { Label } from '../ui/label';
import { cn } from '@/lib/utils';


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
  Apple,
  Bed,
  Bike,
};


export function HabitCard({ habit, onToggleComplete, onEdit, isTodayView = false }: HabitCardProps) {
  const goal = habit.goal ?? 1;
  const Icon = iconMap[habit.icon] || Leaf;
  const isComplete = habit.currentValue >= goal;
  const isWeekly = habit.frequency === 'weekly';

  const formatDays = (days: string[] | undefined) => {
    if (!days || days.length === 0) return '';
    return days.map(day => day.charAt(0).toUpperCase() + day.slice(1)).join(', ');
  }

  return (
    <Card className={cn(isComplete && isTodayView ? 'bg-primary/10 border-primary/20' : '')}>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1.5">
          <div className="flex items-center space-x-3">
            {isTodayView && (
              <Checkbox 
                id={`complete-${habit.id}`} 
                checked={isComplete}
                onCheckedChange={(checked) => onToggleComplete(habit.id, !!checked)}
              />
            )}
            <div className='flex-1'>
              <Label 
                htmlFor={isTodayView ? `complete-${habit.id}` : undefined} 
                className={cn(
                  "text-base font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70",
                  isTodayView && "cursor-pointer"
                )}
              >
                {habit.name}
              </Label>
              {habit.goal && habit.goal > 1 && (
                <p className="text-xs text-muted-foreground pt-1">
                  Goal: {habit.goal} {habit.unit}
                </p>
              )}
            </div>
          </div>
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
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground h-7">
           {isWeekly && habit.daysOfWeek && habit.daysOfWeek.length > 0 && (
            <p className="text-xs">
              Repeats on: {formatDays(habit.daysOfWeek)}
            </p>
          )}
          {isTodayView && isComplete && (
            <div className="flex items-center gap-1 text-accent ml-auto">
              <CheckCircle2 className="h-4 w-4" />
              <span>Completed</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
