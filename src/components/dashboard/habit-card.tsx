
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Habit } from '@/lib/types';
import { Button } from '../ui/button';
import { Minus, Plus, GlassWater, BookOpen, Dumbbell, Leaf, MoreHorizontal } from 'lucide-react';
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
  onUpdateValue: (habitId: string, change: number) => void;
  onToggleComplete: (habitId: string, isComplete: boolean) => void;
  onEdit: () => void;
}

const iconMap: { [key: string]: LucideIcon } = {
  GlassWater,
  BookOpen,
  Dumbbell,
  Leaf,
};


export function HabitCard({ habit, onUpdateValue, onToggleComplete, onEdit }: HabitCardProps) {
  const progress = Math.min((habit.currentValue / habit.goal) * 100, 100);
  const Icon = iconMap[habit.icon] || Leaf;
  const isComplete = habit.currentValue >= habit.goal;
  const isWeekly = habit.frequency === 'weekly';

  const formatDays = (days: string[] | undefined) => {
    if (!days || days.length === 0) return '';
    return days.map(day => day.charAt(0).toUpperCase() + day.slice(1)).join(', ');
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          {habit.frequency === 'daily' ? (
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
        <div className="text-2xl font-bold">
          {habit.currentValue} / {habit.goal} <span className="text-sm text-muted-foreground">{habit.unit}</span>
        </div>
        <Progress value={progress} className="mt-2 h-2" style={{ '--indicator-color': habit.color } as React.CSSProperties} />
        <div className="flex items-center justify-end gap-2 mt-4">
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onUpdateValue(habit.id, -1)}>
                <Minus className="h-4 w-4" />
                <span className="sr-only">Decrease</span>
            </Button>
            <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => onUpdateValue(habit.id, 1)}>
                <Plus className="h-4 w-4" />
                <span className="sr-only">Increase</span>
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
