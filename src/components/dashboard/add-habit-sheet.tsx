
'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Habit, DayOfWeek } from '@/lib/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface AddHabitSheetProps {
  onAddHabit: (newHabit: Omit<Habit, 'id' | 'currentValue'>) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const days: { id: DayOfWeek; label: string }[] = [
  { id: 'mon', label: 'M' },
  { id: 'tue', label: 'T' },
  { id: 'wed', label: 'W' },
  { id: 'thu', label: 'T' },
  { id: 'fri', label: 'F' },
  { id: 'sat', label: 'S' },
  { id: 'sun', label: 'S' },
];

export function AddHabitSheet({ onAddHabit, open, onOpenChange }: AddHabitSheetProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [unit, setUnit] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | undefined>(
    undefined
  );
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([]);
  const [notificationTime, setNotificationTime] = useState('');
  
  const [selectedIcon, setSelectedIcon] = useState('GlassWater');
  const isMobile = useIsMobile();


  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const resetForm = () => {
    setName('');
    setGoal('');
    setUnit('');
    setFrequency(undefined);
    setSelectedIcon('GlassWater');
    setSelectedDays([]);
    setNotificationTime('');
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !frequency || !selectedIcon) return;
    if (frequency === 'weekly' && selectedDays.length === 0) {
        // Here you might want to show an error to the user
        alert("Please select at least one day for a weekly habit.");
        return;
    }

    onAddHabit({
      name,
      goal: goal ? parseInt(goal, 10) : 1,
      unit,
      frequency,
      icon: selectedIcon,
      color: `hsl(var(--chart-${(Math.floor(Math.random() * 5) + 1)}))`,
      daysOfWeek: frequency === 'weekly' ? selectedDays : undefined,
      notificationTime: notificationTime || undefined,
    });

    resetForm();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={(isOpen) => {
      if (!isOpen) {
        resetForm();
      }
      onOpenChange(isOpen);
    }}>
      <SheetContent 
        side={isMobile ? 'bottom' : 'right'}
        className={cn(isMobile ? 'rounded-t-lg' : '')}
      >
        <form onSubmit={handleSubmit}>
          <SheetHeader>
            <SheetTitle>Create a New Habit</SheetTitle>
            <SheetDescription>
              Define a new habit you want to track. Be specific for the best
              results.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Habit Name
              </Label>
              <Input
                id="name"
                placeholder="e.g., Drink water"
                className="col-span-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="goal" className="text-right">
                Goal
              </Label>
              <Input
                id="goal"
                type="number"
                placeholder="e.g., 8 (optional)"
                className="col-span-3"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="unit" className="text-right">
                Unit
              </Label>
              <Input
                id="unit"
                placeholder="e.g., glasses (optional)"
                className="col-span-3"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="frequency" className="text-right">
                Frequency
              </Label>
              <Select
                onValueChange={(value: 'daily' | 'weekly') =>
                  setFrequency(value)
                }
                value={frequency}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {frequency === 'weekly' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Repeat on</Label>
                <div className="col-span-3 flex justify-between">
                  {days.map(day => (
                    <Button
                      key={day.id}
                      type="button"
                      variant={selectedDays.includes(day.id) ? 'default' : 'outline'}
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() => toggleDay(day.id)}
                    >
                      {day.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="icon" className="text-right">
                Icon
              </Label>
              <Select
                onValueChange={(value: string) =>
                  setSelectedIcon(value)
                }
                value={selectedIcon}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select an icon" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="GlassWater">Water</SelectItem>
                  <SelectItem value="BookOpen">Reading</SelectItem>
                  <SelectItem value="Dumbbell">Workout</SelectItem>
                  <SelectItem value="Leaf">Meditation</SelectItem>
                  <SelectItem value="Apple">Eat Healthy</SelectItem>
                  <SelectItem value="Bed">Sleep</SelectItem>
                  <SelectItem value="Bike">Cycling</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="notificationTime" className="text-right">
                Reminder
              </Label>
              <Input
                id="notificationTime"
                type="time"
                className="col-span-3"
                value={notificationTime}
                onChange={(e) => setNotificationTime(e.target.value)}
              />
            </div>
          </div>
          <SheetFooter>
            <Button type="submit">Save Habit</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
