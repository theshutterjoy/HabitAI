import type { LucideIcon } from "lucide-react";

export interface Habit {
  id: string;
  name: string;
  icon: LucideIcon;
  goal: number;
  unit: string;
  frequency: 'daily' | 'weekly';
  currentValue: number;
  color: string;
}

export interface WeeklyProgress {
  day: string;
  value: number;
}
