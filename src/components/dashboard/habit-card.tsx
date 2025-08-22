
import { Card, CardContent } from '@/components/ui/card';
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
    <Card className={cn('flex flex-col justify-between', isComplete && isTodayView ? 'bg-primary/10 border-primary/20' : '')}>
      <CardContent className="p-4 flex flex-col justify-between flex-1">
        <div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {isTodayView && (
                <Checkbox 
                  id={`complete-${habit.id}`} 
                  checked={isComplete}
                  onCheckedChange={(checked) => onToggleComplete(habit.id, !!checked)}
                />
              )}
              <div className='flex-1 min-w-0'>
                <Label 
                  htmlFor={isTodayView ? `complete-${habit.id}` : undefined} 
                  className={cn(
                    "font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 truncate",
                    isTodayView && "cursor-pointer"
                  )}
                  title={habit.name}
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
            
            <div className="flex items-center gap-2 flex-shrink-0">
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
          </div>
        </div>

        <div className="flex justify-between items-end text-sm text-muted-foreground h-5 mt-2">
          <div className="flex-1">
            {isWeekly && habit.daysOfWeek && habit.daysOfWeek.length > 0 && (
              <p className="text-xs truncate" title={formatDays(habit.daysOfWeek)}>
                {formatDays(habit.daysOfWeek)}
              </p>
            )}
          </div>
          {isTodayView && isComplete && (
            <div className="flex items-center gap-1 text-accent flex-shrink-0 ml-2">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-xs">Completed</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
