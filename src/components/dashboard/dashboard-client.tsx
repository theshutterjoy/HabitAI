
'use client';

import { useState, useEffect, useCallback } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import type { Habit, DayOfWeek, DailyProgressRecord, WeeklyProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { subDays, format, parseISO, startOfDay, formatISO, getDay } from 'date-fns';
import { HabitHistoryDialog } from '@/components/dashboard/habit-history-dialog';
import { AICompanionDialog } from '@/components/dashboard/ai-companion-dialog';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import { auth, db } from '@/lib/firebase/client';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

interface StoredData {
  habits: Habit[];
  history: DailyProgressRecord[];
}

const today = startOfDay(new Date());

export function DashboardClient() {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [userName, setUserName] = useState('there');
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);
  
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAICompanionOpen, setIsAICompanionOpen] = useState(false);
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<DailyProgressRecord | null>(null);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(format(new Date(), 'MMM d, yyyy'));
  }, []);
  
  // Handle Auth State Change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoadingAuth(true);
      setIsDataLoaded(false); // Reset data loaded flag on auth change
      if (user) {
        setUser(user);
        setIsGuest(false);
        const userDocRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(userDocRef);
        if (profileSnap.exists()) {
          setUserName(profileSnap.data().firstName || 'there');
        } else {
          setUserName('there');
        }
      } else {
        setUser(null);
        setIsGuest(true);
        setUserName('Guest');
      }
      setLoadingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  // Handle Data Loading and Migration from localStorage
   useEffect(() => {
    if (loadingAuth) return; // Wait until auth state is determined

    let key = isGuest ? 'habits-data-guest' : (user ? `habits-data-${user.uid}` : null);
    if (!key) return; // Don't do anything if no key is available

    // Migrate guest data if it exists and we're newly logged in
    if (user && !isGuest) {
        const guestData = localStorage.getItem('habits-data-guest');
        if (guestData) {
          localStorage.setItem(key, guestData);
          localStorage.removeItem('habits-data-guest');
        }
    }
      
    const userData = localStorage.getItem(key);
    if (userData) {
      try {
        const { habits: storedHabits, history: storedHistory }: StoredData = JSON.parse(userData);
        setHabits(storedHabits || []);
        setDailyProgressHistory(storedHistory || []);
      } catch (error) {
        console.error("Failed to parse user data from localStorage", error);
        setHabits([]);
        setDailyProgressHistory([]);
      }
    } else {
      // No data found, start fresh
      setHabits([]);
      setDailyProgressHistory([]);
    }
    setIsDataLoaded(true); // Mark data as loaded
  }, [user, isGuest, loadingAuth]);


  // Recalculate and update today's progress record when habits change
  useEffect(() => {
    // This effect should only run after initial data has been loaded.
    if (!isDataLoaded) return;

    const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
    const todayDay = dayMap[getDay(today)];
    const todayDateISO = formatISO(today, { representation: 'date' });

    const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
    const existingRecord = dailyProgressHistory.find(r => r.date === todayDateISO);

    if (todaysHabits.length === 0) {
      if (existingRecord) {
        setDailyProgressHistory(prev => prev.filter(r => r.date !== todayDateISO));
      }
      return;
    }

    const completedCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
    const totalCount = todaysHabits.length;
    const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    
    const completed_habits = todaysHabits.reduce((acc, habit) => {
        if (habit.currentValue > 0) {
            acc[habit.id] = {
                name: habit.name,
                currentValue: habit.currentValue,
                goal: habit.goal ?? 1,
            };
        }
        return acc;
    }, {} as StoredData['history'][0]['completed_habits']);

    const todayRecord: DailyProgressRecord = {
        date: todayDateISO,
        completed_habits,
        completedCount,
        totalCount,
        completionPercentage,
    };
    
    if (!existingRecord || JSON.stringify(existingRecord) !== JSON.stringify(todayRecord)) {
      setDailyProgressHistory(prevHistory => {
        const otherDays = prevHistory.filter(r => r.date !== todayDateISO);
        return [...otherDays, todayRecord];
      });
    }
  }, [habits, isDataLoaded, dailyProgressHistory]);


  // Persist data to localStorage whenever it changes
  useEffect(() => {
    if (loadingAuth || !isDataLoaded) return;

    const key = isGuest ? 'habits-data-guest' : (user ? `habits-data-${user.uid}` : null);
    if (key) {
        const data: StoredData = { habits, history: dailyProgressHistory };
        localStorage.setItem(key, JSON.stringify(data));
    }
  }, [habits, dailyProgressHistory, user, isGuest, loadingAuth, isDataLoaded]);

  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayDay = dayMap[getDay(today)];

  const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  const weeklyHabits = habits.filter(h => h.frequency === 'weekly');
  
  const todayProgress = dailyProgressHistory.find(r => r.date === formatISO(today, { representation: 'date' }));
  const completionPercentage = todayProgress?.completionPercentage ?? 0;

  const addHabit = (newHabitData: Omit<Habit, 'id' | 'currentValue'>) => {
    const newHabit: Habit = {
      ...newHabitData,
      id: new Date().toISOString() + Math.random().toString(), // Simple unique ID
      currentValue: 0,
    };
    setHabits(prev => [...prev, newHabit]);
  };

  const updateHabit = (updatedHabit: Habit) => {
    setHabits(habits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    setSelectedHabit(null);
  };
  
  const deleteHabit = (habitId: string) => {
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
    const record = dailyProgressHistory.find(r => r.date === formatISO(parseISO(date), { representation: 'date' }));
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
    if (habits.length === 0) {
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
        const dateString = formatISO(date, { representation: 'date' });
        const record = dailyProgressHistory.find(r => r.date === dateString);
        return {
            date: date.toISOString(),
            day: format(date, 'E'),
            value: record?.completedCount ?? 0,
        };
    }).reverse();

  if (loadingAuth || !isDataLoaded) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin" />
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
              {currentDate && <p className="text-muted-foreground mt-2 text-sm">Today is {currentDate}</p>}
            </div>
             <div className="flex items-center gap-2">
                {isGuest ? (
                     <Button size="lg" asChild>
                        <a href="/login">Login to Sync</a>
                    </Button>
                ) : (
                    <>
                        <Button
                            size="lg"
                            className="hidden md:flex bg-background text-foreground hover:bg-accent/10 hover:text-white relative bg-clip-padding before:absolute before:inset-0 before:-z-10 before:rounded-md before:bg-ai-gradient before:content-['']"
                            onClick={() => setIsAICompanionOpen(true)}
                        >
                            <Sparkles className="mr-2 h-5 w-5" />
                            AI Companion
                        </Button>
                      <Button size="lg" className="hidden md:flex" onClick={() => setIsAddSheetOpen(true)}>
                          <Plus className="mr-2 h-5 w-5" />
                          Add New Habit
                      </Button>
                    </>
                )}
            </div>
          </div>
          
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
               {!isGuest && (
                 <div className="p-0.5 rounded-full bg-ai-gradient shadow-lg">
                    <Button className="h-16 w-16 rounded-full" variant="secondary" onClick={() => setIsAICompanionOpen(true)}>
                        <Sparkles className="h-8 w-8" />
                        <span className="sr-only">AI Companion</span>
                    </Button>
                </div>
               )}
              <Button className="h-16 w-16 rounded-full shadow-lg" onClick={() => setIsAddSheetOpen(true)}>
                  <Plus className="h-8 w-8" />
                  <span className="sr-only">Add New Habit</span>
              </Button>
          </div>
        </div>
      </>
  );
}
