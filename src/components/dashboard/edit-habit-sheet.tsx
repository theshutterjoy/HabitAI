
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
import type { Habit } from '@/lib/types';
import { DeleteHabitDialog } from './delete-habit-dialog';

interface EditHabitSheetProps {
  children: React.ReactNode;
  habit: Habit | null;
  onUpdateHabit: (updatedHabit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenChange: (isOpen: boolean) => void;
}

export function EditHabitSheet({ 
  children,
  habit,
  onUpdateHabit,
  onDeleteHabit,
  onOpenChange 
}: EditHabitSheetProps) {
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [unit, setUnit] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | undefined>(undefined);
  const [selectedIcon, setSelectedIcon] = useState('GlassWater');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const isOpen = habit !== null;

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setGoal(habit.goal.toString());
      setUnit(habit.unit);
      setFrequency(habit.frequency);
      setSelectedIcon(habit.icon);
    }
  }, [habit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habit || !name || !goal || !unit || !frequency || !selectedIcon) return;

    onUpdateHabit({
      ...habit,
      name,
      goal: parseInt(goal, 10),
      unit,
      frequency,
      icon: selectedIcon,
    });
  };

  const handleDelete = () => {
    if (habit) {
      onDeleteHabit(habit.id);
      setIsDeleteDialogOpen(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      {children}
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
                placeholder="e.g., Drink 8 glasses of water"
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
                placeholder="e.g., 8"
                className="col-span-3"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-unit" className="text-right">
                Unit
              </Label>
              <Input
                id="edit-unit"
                placeholder="e.g., glasses"
                className="col-span-3"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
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
                </SelectContent>
              </Select>
            </div>
          </div>
          <SheetFooter className="justify-between">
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
      <DeleteHabitDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDelete}
      />
    </Sheet>
  );
}
