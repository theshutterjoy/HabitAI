
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { subDays, format, parseISO, startOfDay, formatISO } from 'date-fns';
import type { Habit, DailyProgressRecord } from '@/lib/types';
import { DashboardClient } from '@/components/dashboard/dashboard-client';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  const today = startOfDay(new Date());
  const ninetyDaysAgo = formatISO(subDays(today, 90), { representation: 'date' });
  const todayISO = formatISO(today, { representation: 'date' });

  const [
      { data: profile, error: profileError },
      { data: habitsData, error: habitsError },
      { data: todayProgress, error: progressError },
      { data: historyData, error: historyError }
  ] = await Promise.all([
      supabase.from('profiles').select('first_name').eq('id', user.id).single(),
      supabase.from('habits').select('*').eq('user_id', user.id),
      supabase.from('daily_progress').select('completed_habits').eq('user_id', user.id).eq('date', todayISO).single(),
      supabase.from('daily_progress').select('*').eq('user_id', user.id).gte('date', ninetyDaysAgo)
  ]);

  if (profileError && profileError.code !== 'PGRST116') throw profileError;
  if (habitsError) throw habitsError;
  if (progressError && progressError.code !== 'PGRST116') throw progressError;
  if (historyError) throw historyError;
  
  const userName = profile?.first_name || 'there';

  const completedHabitsMap = new Map(Object.entries(todayProgress?.completed_habits || {}));
  
  const initialHabits: Habit[] = (habitsData || []).map(h => ({
      ...h,
      id: h.id,
      currentValue: completedHabitsMap.get(h.id) || 0,
      daysOfWeek: h.days_of_week as any || undefined
  }));

  const initialDailyProgressHistory: DailyProgressRecord[] = (historyData || []).map(d => ({
    ...d, 
    date: formatISO(parseISO(d.date), { representation: 'date' }),
    completionPercentage: d.completion_percentage,
    completedCount: d.completed_count,
    totalCount: d.total_count
  }));

  return (
    <DashboardClient
      user={user}
      userName={userName}
      initialHabits={initialHabits}
      initialDailyProgressHistory={initialDailyProgressHistory}
      today={today.toISOString()}
    />
  );
}
