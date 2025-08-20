'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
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
import { PlusCircle } from 'lucide-react';
import type { Habit } from '@/lib/types';
import { BookOpen, Dumbbell, GlassWater, Leaf } from 'lucide-react';

const iconMap = {
  GlassWater,
  BookOpen,
  Dumbbell,
  Leaf,
};

interface AddHabitSheetProps {
  onAddHabit: (newHabit: Omit<Habit, 'id' | 'currentValue'>) => void;
}

export function AddHabitSheet({ onAddHabit }: AddHabitSheetProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [unit, setUnit] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | undefined>(
    undefined
  );
  
  // A simple way to assign an icon and color
  const [selectedIcon, setSelectedIcon] = useState('GlassWater');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !goal || !unit || !frequency || !selectedIcon) return;

    onAddHabit({
      name,
      goal: parseInt(goal, 10),
      unit,
      frequency,
      icon: iconMap[selectedIcon as keyof typeof iconMap],
      color: `hsl(var(--chart-${(Math.floor(Math.random() * 5) + 1)}))`,
    });

    // Reset form and close sheet
    setName('');
    setGoal('');
    setUnit('');
    setFrequency(undefined);
    setSelectedIcon('GlassWater');
    setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="lg">
          <PlusCircle className="mr-2 h-5 w-5" />
          Add New Habit
        </Button>
      </SheetTrigger>
      <SheetContent>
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
                placeholder="e.g., Drink 8 glasses of water"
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
                placeholder="e.g., 8"
                className="col-span-3"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="unit" className="text-right">
                Unit
              </Label>
              <Input
                id="unit"
                placeholder="e.g., glasses"
                className="col-span-3"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                required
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
              <Label htmlFor="icon" className="text-right">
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
          <SheetFooter>
            <Button type="submit">Save Habit</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
