
'use client';

import { useEffect, useState } from 'react';
import { generateHabitTip } from '@/ai/flows/generate-habit-tip';
import { Skeleton } from '@/components/ui/skeleton';
import { Lightbulb } from 'lucide-react';

export function HabitTip() {
  const [tip, setTip] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTip() {
      try {
        setLoading(true);
        const result = await generateHabitTip();
        setTip(result.tip);
      } catch (error) {
        console.error('Failed to generate habit tip:', error);
        setTip('Start small and build momentum. Consistency is key!');
      } finally {
        setLoading(false);
      }
    }
    fetchTip();
  }, []);

  if (loading) {
    return <Skeleton className="h-5 w-72 mt-2" />;
  }

  return (
    <p className="text-muted-foreground mt-2 flex items-center gap-2 text-sm">
      <Lightbulb className="h-4 w-4 text-accent" />
      <span>{tip}</span>
    </p>
  );
}
