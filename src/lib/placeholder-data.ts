import type { Habit, WeeklyProgress } from './types';
import { BookOpen, Dumbbell, GlassWater, Leaf } from 'lucide-react';

export const habits: Habit[] = [
  {
    id: '1',
    name: 'Drink Water',
    icon: GlassWater,
    goal: 8,
    unit: 'glasses',
    frequency: 'daily',
    currentValue: 5,
    color: 'hsl(var(--chart-1))',
  },
  {
    id: '2',
    name: 'Read Book',
    icon: BookOpen,
    goal: 30,
    unit: 'minutes',
    frequency: 'daily',
    currentValue: 10,
    color: 'hsl(var(--chart-2))',
  },
  {
    id: '3',
    name: 'Workout',
    icon: Dumbbell,
    goal: 3,
    unit: 'times',
    frequency: 'weekly',
    currentValue: 1,
    color: 'hsl(var(--chart-3))',
  },
  {
    id: '4',
    name: 'Meditate',
    icon: Leaf,
    goal: 15,
    unit: 'minutes',
    frequency: 'daily',
    currentValue: 15,
    color: 'hsl(var(--chart-4))',
  },
];

export const weeklyProgressData: WeeklyProgress[] = [
  { day: 'Mon', value: 3 },
  { day: 'Tue', value: 4 },
  { day: 'Wed', value: 2 },
  { day: 'Thu', value: 5 },
  { day: 'Fri', value: 4 },
  { day: 'Sat', value: 6 },
  { day: 'Sun', value: 3 },
];
