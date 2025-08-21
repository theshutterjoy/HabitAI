import type { LucideProps } from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";
import type { Json } from "./supabase/database.types";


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
  user_id?: string;
}

export interface WeeklyProgress {
  day: string;
  value: number;
  date: string;
}

export interface DailyProgressRecord {
    date: string; // Stored as 'YYYY-MM-DD'
    completion_percentage: number;
    completed_count: number;
    total_count: number;
    completed_habits: Json;
    habits?: Habit[];
    user_id?: string;
}
