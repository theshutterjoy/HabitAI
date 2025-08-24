
'use client';
import { useState, useEffect } from 'react';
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
import { DeleteHabitDialog } from './delete-habit-dialog';
import { cn } from '@/lib/utils';

interface EditHabitSheetProps {
  habit: Habit | null;
  onUpdateHabit: (updatedHabit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenChange: (isOpen: boolean) => void;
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

export function EditHabitSheet({ 
  habit,
  onUpdateHabit,
  onDeleteHabit,
  onOpenChange 
}: EditHabitSheetProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [unit, setUnit] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | undefined>(undefined);
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([]);
  const [selectedIcon, setSelectedIcon] = useState('GlassWater');
  const [notificationTime, setNotificationTime] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const isOpen = habit !== null;

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setGoal(habit.goal?.toString() ?? '');
      setUnit(habit.unit ?? '');
      setFrequency(habit.frequency);
      setSelectedIcon(habit.icon);
      setSelectedDays(habit.daysOfWeek || []);
      setNotificationTime(habit.notificationTime || '');
    }
  }, [habit]);

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays(prev => 
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habit || !name || !frequency || !selectedIcon) return;
    if (frequency === 'weekly' && selectedDays.length === 0) {
        alert("Please select at least one day for a weekly habit.");
        return;
    }

    onUpdateHabit({
      ...habit,
      name,
      goal: goal ? parseInt(goal, 10) : 1,
      unit,
      frequency,
      icon: selectedIcon,
      daysOfWeek: frequency === 'weekly' ? selectedDays : undefined,
      notificationTime: notificationTime || undefined,
    });
  };

  const handleDelete = () => {
    if (habit) {
      onDeleteHabit(habit.id);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <>
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent>
        <form onSubmit={handleSubmit}>
          <SheetHeader>
            <SheetTitle>Edit Habit</SheetTitle>
            <SheetDescription>
              Update the details of your habit.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">
                Habit Name
              </Label>
              <Input
                id="edit-name"
                placeholder="e.g., Drink water"
                className="col-span-3"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-goal" className="text-right">
                Goal
              </Label>
              <Input
                id="edit-goal"
                type="number"
                placeholder="e.g., 8 (optional)"
                className="col-span-3"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-unit" className="text-right">
                Unit
              </Label>
              <Input
                id="edit-unit"
                placeholder="e.g., glasses (optional)"
                className="col-span-3"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-frequency" className="text-right">
                Frequency
              </Label>
              <Select
                onValueChange={(value: 'daily' | 'weekly') =>
                  setFrequency(value)
                }
                value={frequency}
                required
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
              <Label htmlFor="edit-icon" className="text-right">
                Icon
              </Label>
              <Select
                onValueChange={(value: string) =>
                  setSelectedIcon(value)
                }
                value={selectedIcon}
                required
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
              <Label htmlFor="edit-notificationTime" className="text-right">
                Reminder
              </Label>
              <Input
                id="edit-notificationTime"
                type="time"
                className="col-span-3"
                value={notificationTime}
                onChange={(e) => setNotificationTime(e.target.value)}
              />
            </div>
          </div>
          <SheetFooter className="justify-between sm:justify-between gap-2">
            <Button 
                type="button" 
                variant="destructive" 
                onClick={() => setIsDeleteDialogOpen(true)}
            >
              Delete
            </Button>
            <Button type="submit">Save Changes</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
    <DeleteHabitDialog
      open={isDeleteDialogOpen}
      onOpenChange={setIsDeleteDialogOpen}
      onConfirm={handleDelete}
    />
    </>
  );
}
