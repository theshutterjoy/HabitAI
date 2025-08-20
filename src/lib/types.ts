import type { LucideProps } from "lucide-react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";

// A bit of a hack to get the LucideIcon type.
export type LucideIcon = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;

export interface Habit {
  id: string;
  name: string;
  // Storing the icon name as a string
  icon: string;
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
