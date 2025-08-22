
import { createClient } from '@/lib/supabase/server';
import { subDays, formatISO, parseISO, startOfDay } from 'date-fns';
import type { Habit, DailyProgressRecord } from '@/lib/types';
import { DashboardClient } from '@/components/dashboard/dashboard-client';
import type { User } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = createClient();
  
  // Temporarily disable auth check and create a mock user
  // const { data: { user } } = await supabase.auth.getUser();
  // if (!user) {
  //   redirect('/login');
  // }
  const user: User | null = {
    id: 'guest-user',
    app_metadata: {},
    user_metadata: {},
    aud: 'authenticated',
    created_at: new Date().toISOString(),
  };

  const today = startOfDay(new Date());
  const ninetyDaysAgo = formatISO(subDays(today, 90), { representation: 'date' });
  const todayISO = formatISO(today, { representation: 'date' });

  let profile, habitsData, todayProgress, historyData;

  if (user) {
    const [
        { data: profileData, error: profileError },
        { data: habitsResult, error: habitsError },
        { data: progressResult, error: progressError },
        { data: historyResult, error: historyError }
    ] = await Promise.all([
        supabase.from('profiles').select('first_name').eq('id', user.id).single(),
        supabase.from('habits').select('*').eq('user_id', user.id),
        supabase.from('daily_progress').select('completed_habits').eq('user_id', user.id).eq('date', todayISO).single(),
        supabase.from('daily_progress').select('*').eq('user_id', user.id).gte('date', ninetyDaysAgo)
    ]);
    
    if (profileError && profileError.code !== 'PGRST116') console.error(profileError);
    if (habitsError) console.error(habitsError);
    if (progressError && progressError.code !== 'PGRST116') console.error(progressError);
    if (historyError) console.error(historyError);

    profile = profileData;
    habitsData = habitsResult;
    todayProgress = progressResult;
    historyData = historyResult;
  }
  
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
