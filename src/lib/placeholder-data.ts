import type { Habit, WeeklyProgress } from './types';

export const habits: Habit[] = [
  {
    id: '1',
    name: 'Drink Water',
    icon: 'GlassWater',
    goal: 8,
    unit: 'glasses',
    frequency: 'daily',
    currentValue: 5,
    color: 'hsl(var(--chart-1))',
  },
  {
    id: '2',
    name: 'Read Book',
    icon: 'BookOpen',
    goal: 30,
    unit: 'minutes',
    frequency: 'daily',
    currentValue: 10,
    color: 'hsl(var(--chart-2))',
  },
  {
    id: '3',
    name: 'Workout',
    icon: 'Dumbbell',
    goal: 3,
    unit: 'times',
    frequency: 'weekly',
    currentValue: 1,
    color: 'hsl(var(--chart-3))',
  },
  {
    id: '4',
    name: 'Meditate',
    icon: 'Leaf',
    goal: 15,
    unit: 'minutes',
    frequency: 'daily',
    currentValue: 15,
    color: 'hsl(var(--chart-4))',
  },
];

const today = new Date();
const getDayOfWeek = (dayIndex: number) => {
  const date = new Date(today);
  const currentDay = today.getDay();
  // Adjust to make Monday the start of the week (0)
  const adjustedCurrentDay = currentDay === 0 ? 6 : currentDay - 1;
  const dayDifference = dayIndex - adjustedCurrentDay;
  date.setDate(today.getDate() + dayDifference);
  return date;
};

export const weeklyProgressData: WeeklyProgress[] = [
  { day: 'Mon', value: 3, date: getDayOfWeek(0).toISOString() },
  { day: 'Tue', value: 4, date: getDayOfWeek(1).toISOString() },
  { day: 'Wed', value: 2, date: getDayOfWeek(2).toISOString() },
  { day: 'Thu', value: 5, date: getDayOfWeek(3).toISOString() },
  { day: 'Fri', value: 4, date: getDayOfWeek(4).toISOString() },
  { day: 'Sat', value: 6, date: getDayOfWeek(5).toISOString() },
  { day: 'Sun', value: 3, date: getDayOfWeek(6).toISOString() },
];
