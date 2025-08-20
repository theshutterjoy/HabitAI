
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface TodayProgressCircleProps {
  percentage: number;
}

export function TodayProgressCircle({ percentage }: TodayProgressCircleProps) {
  const radius = 80;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <Card className="flex flex-col items-center justify-center h-full">
      <CardHeader>
        <CardTitle>Today's Progress</CardTitle>
        <CardDescription>Total habits completed today.</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center p-6">
        <div className="relative">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="transform -rotate-90"
          >
            <circle
              stroke="hsl(var(--muted))"
              fill="transparent"
              strokeWidth={stroke}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke="hsl(var(--primary))"
              fill="transparent"
              strokeWidth={stroke}
              strokeDasharray={circumference + ' ' + circumference}
              style={{ strokeDashoffset, strokeLinecap: 'round' }}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              className="transition-all duration-300"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-3xl font-bold">
            {Math.round(percentage)}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
