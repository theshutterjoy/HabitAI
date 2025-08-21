
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Sparkles, Loader2, UserPlus } from 'lucide-react';
import type { Habit, DayOfWeek, DailyProgressRecord, WeeklyProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { subDays, format, parseISO, startOfDay, formatISO, parse } from 'date-fns';
import { HabitHistoryDialog } from '@/components/dashboard/habit-history-dialog';
import { HabitTip } from '@/components/dashboard/habit-tip';
import { AICompanionDialog } from '@/components/dashboard/ai-companion-dialog';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import { migrateLocalStorageToSupabase } from '@/services/migration-service';
import Link from 'next/link';


export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const supabase = createClient();
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAICompanionOpen, setIsAICompanionOpen] = useState(false);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<DailyProgressRecord | null>(null);
  const [userName, setUserName] = useState('Guest');
  const [authChecked, setAuthChecked] = useState(false);

  const fetchSupabaseData = useCallback(async (user: User) => {
    // --- Data Migration ---
    const migrationDone = await migrateLocalStorageToSupabase(supabase, user);
    if (migrationDone) {
      console.log("Local data migrated to Supabase. Clearing local storage.");
      localStorage.removeItem('habits');
      localStorage.removeItem('dailyProgressHistory');
      localStorage.removeItem('userProfile');
    }
    
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('first_name')
      .eq('id', user.id)
      .single();
    
    if (profileError && profileError.code !== 'PGRST116') throw profileError;
    setUserName(profile?.first_name || 'there');
    
    const { data: habitsData, error: habitsError } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', user.id);
    
    if (habitsError) throw habitsError;
    
    const today = startOfDay(new Date());
    const { data: todayProgress, error: progressError } = await supabase
      .from('daily_progress')
      .select('completed_habits')
      .eq('user_id', user.id)
      .eq('date', formatISO(today, { representation: 'date' }))
      .single();

    if (progressError && progressError.code !== 'PGRST116') throw progressError;
    
    const completedHabitsMap = new Map(Object.entries(todayProgress?.completed_habits || {}));
    
    const loadedHabits = habitsData.map(h => ({
        ...h,
        id: h.id,
        currentValue: completedHabitsMap.get(h.id) || 0,
        daysOfWeek: h.days_of_week as DayOfWeek[] || undefined
    }));
    setHabits(loadedHabits);

    const ninetyDaysAgo = formatISO(subDays(new Date(), 90), { representation: 'date' });
    const { data: historyData, error: historyError } = await supabase
      .from('daily_progress')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', ninetyDaysAgo);

    if (historyError) throw historyError;
    const formattedHistory = historyData.map(d => ({...d, date: formatISO(parseISO(d.date), { representation: 'date' })}));
    setDailyProgressHistory(formattedHistory);
  }, [supabase]);

  const loadGuestData = useCallback(() => {
    const savedHabits = localStorage.getItem('habits');
    const savedHistory = localStorage.getItem('dailyProgressHistory');
    const today = format(new Date(), 'EEE MMM dd yyyy');

    if (savedHabits) {
        const parsedHabits: Habit[] = JSON.parse(savedHabits);
        // Reset progress for the new day
        const lastVisit = localStorage.getItem('lastVisit');
        if (lastVisit !== today) {
            parsedHabits.forEach(h => h.currentValue = 0);
            localStorage.setItem('habits', JSON.stringify(parsedHabits));
            localStorage.setItem('lastVisit', today);
        }
        setHabits(parsedHabits);
    } else {
        setHabits([]);
    }
    if (savedHistory) {
      setDailyProgressHistory(JSON.parse(savedHistory));
    } else {
        setDailyProgressHistory([]);
    }
    setUserName('Guest');
  }, []);

  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setLoading(true);
        const user = session?.user ?? null;
        setUser(user);
        if (user) {
          setIsGuest(false);
          await fetchSupabaseData(user);
        } else {
          setIsGuest(true);
          loadGuestData();
        }
        setLoading(false);
        setAuthChecked(true);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [supabase, fetchSupabaseData, loadGuestData]);


  // Save progress whenever habits change
  useEffect(() => {
    if (loading || !authChecked) return; 

    const saveProgress = async () => {
      
      const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      const todayDay = dayMap[new Date().getDay()];
      const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
      
      if (todaysHabits.length === 0 && !isGuest) {
        // No need to save if no habits for today, but for guests we might want to save habit list changes
         return;
      }

      const completedCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
      const totalCount = todaysHabits.length;
      const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
      
      const todayDateISO = formatISO(new Date(), { representation: 'date' });

      if (isGuest) {
        localStorage.setItem('habits', JSON.stringify(habits));
        
        let currentHistory = []
        try {
            currentHistory = JSON.parse(localStorage.getItem('dailyProgressHistory') || '[]') as DailyProgressRecord[];
        } catch (e) {
            currentHistory = []
        }

        const todayRecordIndex = currentHistory.findIndex(r => r.date === format(new Date(), 'EEE MMM dd yyyy'));
        
        const newRecord: DailyProgressRecord = {
            date: format(new Date(), 'EEE MMM dd yyyy'),
            completed_count: completedCount,
            total_count: totalCount,
            completion_percentage: completionPercentage,
            habits: todaysHabits,
            completed_habits: {}
        };

        if (todayRecordIndex > -1) {
            currentHistory[todayRecordIndex] = newRecord;
        } else {
            currentHistory.push(newRecord);
        }
        
        setDailyProgressHistory(currentHistory);
        localStorage.setItem('dailyProgressHistory', JSON.stringify(currentHistory));
        return;
      }
      
      if (user) {
        const completed_habits = habits.reduce((acc, habit) => {
          if (habit.currentValue > 0) {
            acc[habit.id] = habit.currentValue;
          }
          return acc;
        }, {} as {[key: string]: number});

        const todayRecord = {
          user_id: user.id,
          date: todayDateISO,
          completed_habits,
          completed_count: completedCount,
          total_count: totalCount,
          completion_percentage: completionPercentage,
        };

        const { error } = await supabase.from('daily_progress').upsert(todayRecord, {
          onConflict: 'user_id, date',
        });
        if (error) console.error("Error saving progress:", error);
      }
    };
    saveProgress();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [habits, user, isGuest, loading, supabase, authChecked]);

  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayDay = dayMap[new Date().getDay()];

  const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  const weeklyHabits = habits.filter(h => h.frequency === 'weekly');
  
  const completedHabitsCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
  const totalTodaysHabits = todaysHabits.length;
  const completionPercentage = totalTodaysHabits > 0 ? (completedHabitsCount / totalTodaysHabits) * 100 : 0;


  const addHabit = async (newHabit: Omit<Habit, 'id' | 'currentValue'>) => {
    if (isGuest) {
        const habitWithId: Habit = { ...newHabit, id: new Date().toISOString(), currentValue: 0 };
        setHabits(prev => [...prev, habitWithId]);
        return;
    }
    if (!user) return;

    const habitToInsert = { ...newHabit, user_id: user.id, days_of_week: newHabit.daysOfWeek };
    // @ts-ignore
    delete habitToInsert.daysOfWeek;

    const { data, error } = await supabase.from('habits').insert(habitToInsert).select().single();
    if (error) { console.error('Error adding habit:', error); return; }
    
    const newHabitFull: Habit = { ...data, id: data.id, currentValue: 0, daysOfWeek: data.days_of_week as DayOfWeek[] || undefined };
    setHabits((prevHabits) => [...prevHabits, newHabitFull]);
  };

  const updateHabit = async (updatedHabit: Habit) => {
    if (isGuest) {
        setHabits(habits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
        setSelectedHabit(null);
        return;
    }

    const { id, name, goal, unit, frequency, icon, color, daysOfWeek } = updatedHabit;
     const { error } = await supabase
      .from('habits')
      .update({ name, goal, unit, frequency, icon, color, days_of_week: daysOfWeek })
      .eq('id', id);
    
    if (error) { console.error('Error updating habit', error); return; }
    setHabits(habits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    setSelectedHabit(null);
  };
  
  const deleteHabit = async (habitId: string) => {
    if (isGuest) {
        setHabits(habits.filter(h => h.id !== habitId));
        setSelectedHabit(null);
        return;
    }

    const { error } = await supabase.from('habits').delete().eq('id', habitId);
    if (error) { console.error('Error deleting habit', error); return; }
    setHabits(habits.filter(h => h.id !== habitId));
    setSelectedHabit(null);
  };

  const toggleHabitCompletion = (habitId: string, isComplete: boolean) => {
    setHabits(habits.map(h => {
      if (h.id === habitId) {
        return { ...h, currentValue: isComplete ? (h.goal ?? 1) : 0 };
      }
      return h;
    }));
  };

  const handleDayClick = (date: string) => {
    const record = dailyProgressHistory.find(r => (isGuest ? r.date === date : r.date === formatISO(parseISO(date), { representation: 'date' })));
    if (record) {
      setSelectedHistoryRecord(record);
    }
  };
  
  const renderEmptyState = (title: string) => (
    <div className="text-center py-12">
        <h2 className="text-2xl font-semibold">Welcome to your {title} habits!</h2>
        <p className="text-muted-foreground mt-2">
            You haven't added any habits for this view yet.
        </p>
        <Button className="mt-6" onClick={() => setIsAddSheetOpen(true)}>
            <Plus className="mr-2 h-5 w-5" />
            Add Your First Habit
        </Button>
    </div>
  )
  
  const renderHabitList = (habitList: Habit[], isTodayView: boolean, emptyStateTitle: string) => {
    if (loading) return <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    
    if (habits.length === 0 && habitList.length === 0) {
      return (
        <div className="text-center py-12">
            <h2 className="text-2xl font-semibold">Start Building Your Habits</h2>
            <p className="text-muted-foreground mt-2">
                Click the button below to add your first habit and start your journey.
            </p>
            <Button className="mt-6" onClick={() => setIsAddSheetOpen(true)}>
                <Plus className="mr-2 h-5 w-5" />
                Add Your First Habit
            </Button>
        </div>
      );
    }
    
    if (habitList.length === 0) return renderEmptyState(emptyStateTitle);
    
    if (isTodayView) {
      return (
        <>
        <DailyProgress 
          percentage={completionPercentage} 
          history={dailyProgressHistory}
          onDayClick={handleDayClick}
          isGuest={isGuest}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mt-6">
          {habitList.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onEdit={() => setSelectedHabit(habit)}
              onToggleComplete={toggleHabitCompletion}
              isTodayView={true}
            />
          ))}
        </div>
        </>
      );
    }

    return (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mt-6">
        {habitList.map((habit) => (
          <HabitCard 
            key={habit.id} 
            habit={habit} 
            onEdit={() => setSelectedHabit(habit)}
            onToggleComplete={toggleHabitCompletion}
            isTodayView={false}
          />
        ))}
      </div>
    )
  }
  
    const weeklyChartData: WeeklyProgress[] = Array.from({ length: 7 }).map((_, i) => {
        const date = subDays(new Date(), i);
        const dateString = isGuest ? format(date, 'EEE MMM dd yyyy') : formatISO(date, { representation: 'date' });
        const record = dailyProgressHistory.find(r => r.date === dateString);
        return {
            date: date.toISOString(),
            day: format(date, 'E'),
            value: record?.completed_count ?? 0,
        };
    }).reverse();
    
  if (loading || !authChecked) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <AddHabitSheet onAddHabit={addHabit} open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen} />
      <EditHabitSheet 
        habit={selectedHabit}
        onUpdateHabit={updateHabit}
        onDeleteHabit={deleteHabit}
        onOpenChange={(isOpen) => !isOpen && setSelectedHabit(null)}
      />
       <HabitHistoryDialog 
        record={selectedHistoryRecord}
        onOpenChange={(isOpen) => !isOpen && setSelectedHistoryRecord(null)}
        isGuest={isGuest}
       />
        <AICompanionDialog open={isAICompanionOpen} onOpenChange={setIsAICompanionOpen} />
        <div className="grid gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome, {userName}</h1>
              <HabitTip />
            </div>
            <div className="flex items-center gap-2">
                 <div className="hidden md:flex p-0.5 rounded-md bg-ai-gradient">
                   <Button
                      size="lg"
                      className="bg-background text-foreground hover:bg-accent/10 hover:text-white"
                      onClick={() => setIsAICompanionOpen(true)}
                   >
                      <Sparkles className="mr-2 h-5 w-5" />
                      AI Companion
                  </Button>
                 </div>
              <Button size="lg" className="hidden md:flex" onClick={() => setIsAddSheetOpen(true)}>
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Habit
              </Button>
            </div>
          </div>
          
          {isGuest && (
            <Card className="bg-primary/10 border-primary/20">
                <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <UserPlus className="h-6 w-6 text-primary" />
                        <div>
                            <h3 className="font-semibold">Your data isn't saved!</h3>
                            <p className="text-sm text-muted-foreground">Create a free account to save your progress and sync across devices.</p>
                        </div>
                    </div>
                    <Button asChild className="w-full md:w-auto flex-shrink-0">
                        <Link href="/signup">Sign Up Now</Link>
                    </Button>
                </CardContent>
            </Card>
          )}
           <Tabs defaultValue="today" className="w-full">
            <TabsList>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
            </TabsList>
            <TabsContent value="today">
              {renderHabitList(todaysHabits, true, 'Today\'s')}
            </TabsContent>
            <TabsContent value="weekly">
              {renderHabitList(weeklyHabits, false, 'Weekly')}
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-1 gap-6 md:gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Consistency</CardTitle>
              </CardHeader>
              <CardContent>
                <ProgressChart data={weeklyChartData} />
              </CardContent>
            </Card>
          </div>
          
          {/* Floating Action Buttons for Mobile */}
          <div className="md:hidden fixed bottom-6 right-6 z-50 flex flex-col items-center gap-4">
               <div className="p-0.5 rounded-full bg-ai-gradient shadow-lg">
                <Button className="h-16 w-16 rounded-full" variant="secondary" onClick={() => setIsAICompanionOpen(true)}>
                    <Sparkles className="h-8 w-8" />
                    <span className="sr-only">AI Companion</span>
                </Button>
               </div>
              <Button className="h-16 w-16 rounded-full shadow-lg" onClick={() => setIsAddSheetOpen(true)}>
                  <Plus className="h-8 w-8" />
                  <span className="sr-only">Add New Habit</span>
              </Button>
          </div>
        </div>
      </>
  );
}
