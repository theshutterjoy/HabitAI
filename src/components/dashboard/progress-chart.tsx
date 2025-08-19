'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { WeeklyProgress } from '@/lib/types';
import { CardDescription } from '../ui/card';

interface ProgressChartProps {
  data: WeeklyProgress[];
}

const chartConfig = {
  value: {
    label: 'Completed Habits',
    color: 'hsl(var(--primary))',
  },
};

export function ProgressChart({ data }: ProgressChartProps) {
  return (
    <>
      <CardDescription>Number of habits completed each day this week.</CardDescription>
      <div className="h-[250px] w-full mt-4">
        <ChartContainer config={chartConfig} className="w-full h-full">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis allowDecimals={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="value" fill="var(--color-value)" radius={4} />
          </BarChart>
        </ChartContainer>
      </div>
    </>
  );
}
