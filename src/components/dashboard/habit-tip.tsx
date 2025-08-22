
'use client';

import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

export function HabitTip() {
  const [currentDate, setCurrentDate] = useState<string | null>(null);

  useEffect(() => {
    setCurrentDate(format(new Date(), "MMM d, yyyy"));
  }, []);

  if (!currentDate) {
    return <Skeleton className="h-5 w-48 mt-2" />;
  }

  return (
    <p className="text-muted-foreground mt-2 text-sm">
      Today is {currentDate}
    </p>
  );
}
