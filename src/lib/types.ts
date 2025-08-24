
import type { LucideProps } from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";

// A bit of a hack to get the LucideIcon type.
export type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface Habit {
  id: string;
  name: string;
  // Storing the icon name as a string
  icon: string;
  goal?: number;
  unit?: string;
  frequency: 'daily' | 'weekly';
  currentValue: number;
  color: string;
  daysOfWeek?: DayOfWeek[];
  notificationTime?: string;
}

export interface WeeklyProgress {
  day: string;
  value: number;
  date: string;
}

export interface DailyProgressRecord {
    date: string; // Stored as 'YYYY-MM-DD'
    completionPercentage: number;
    completedCount: number;
    totalCount: number;
    completed_habits: { 
      [habitId: string]: {
        name: string;
        currentValue: number;
        goal: number;
      } 
    };
}

    