
'use client';

import { useState, useEffect } from 'react';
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
import { HabitTip } from '@/components/dashboard/habit-tip';
import { AICompanionDialog } from '@/components/dashboard/ai-companion-dialog';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import { auth, db } from '@/lib/firebase/client';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, setDoc, getDoc } from 'firebase/firestore';


export function DashboardClient() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [userName, setUserName] = useState('there');
  const [loading, setLoading] = useState(true);
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);
  
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAICompanionOpen, setIsAICompanionOpen] = useState(false);
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<DailyProgressRecord | null>(null);
  
  const today = startOfDay(new Date());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);

        const fetchProfileWithRetry = async (retries = 3, delay = 500) => {
            for (let i = 0; i < retries; i++) {
                const userDocRef = doc(db, 'users', user.uid);
                const profileSnap = await getDoc(userDocRef);
                if (profileSnap.exists()) {
                    setUserName(profileSnap.data().firstName || 'there');
                    return; // Exit if profile is found
                }
                // Wait before retrying
                await new Promise(res => setTimeout(res, delay));
            }
        };
        
        // Fetch habits and progress in parallel
        const habitsCollectionRef = collection(db, `users/${user.uid}/habits`);
        const ninetyDaysAgo = formatISO(subDays(today, 90), { representation: 'date' });
        const progressCollectionRef = collection(db, `users/${user.uid}/daily_progress`);
        const progressQuery = query(progressCollectionRef, where("date", ">=", ninetyDaysAgo));

        const [habitsSnap, progressSnap] = await Promise.all([
          getDocs(habitsCollectionRef),
          getDocs(progressQuery),
          fetchProfileWithRetry()
        ]);
        
        // Process habits
        const initialHabits: Habit[] = habitsSnap.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        } as Habit));

        // Get today's progress to set initial values
        const todayISO = formatISO(today, { representation: 'date' });
        const todayProgressDocRef = doc(db, `users/${user.uid}/daily_progress`, todayISO);
        const todayProgressSnap = await getDoc(todayProgressDocRef);
        const completedHabitsMap = new Map(Object.entries(todayProgressSnap.data()?.completed_habits || {}));

        setHabits(initialHabits.map(h => ({
            ...h,
            currentValue: completedHabitsMap.get(h.id) || 0
        })));
        
        // Process history
        const initialHistory: DailyProgressRecord[] = progressSnap.docs.map(doc => doc.data() as DailyProgressRecord);
        setDailyProgressHistory(initialHistory);

      } else {
        router.push('/login');
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router, today]);

  // Save progress whenever habits change
  useEffect(() => {
    const saveProgress = async () => {
      if (!user) return;
      
      const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
      const todayDay = dayMap[getDay(today)];
      const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
      
      const completedCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
      const totalCount = todaysHabits.length;
      const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
      
      const todayDateISO = formatISO(today, { representation: 'date' });
      
      const completed_habits = habits.reduce((acc, habit) => {
        if (habit.currentValue > 0) {
          acc[habit.id] = habit.currentValue;
        }
        return acc;
      }, {} as {[key: string]: number});

      const todayRecord: DailyProgressRecord = {
        date: todayDateISO,
        completed_habits,
        completedCount,
        totalCount,
        completionPercentage,
      };

      const todayProgressDocRef = doc(db, `users/${user.uid}/daily_progress`, todayDateISO);
      
      try {
        await setDoc(todayProgressDocRef, todayRecord, { merge: true });
         // Update local history
        setDailyProgressHistory(prevHistory => {
            const todayIndex = prevHistory.findIndex(r => r.date === todayDateISO);
            if (todayIndex > -1) {
                const newHistory = [...prevHistory];
                newHistory[todayIndex] = {...newHistory[todayIndex], ...todayRecord};
                return newHistory;
            }
            return [...prevHistory, todayRecord];
        })
      } catch (error) {
        console.error("Error saving progress:", error);
      }
    };
    
    if (user && habits.length > 0) {
        saveProgress();
    }
  }, [habits, user, today]);

  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayDay = dayMap[getDay(today)];

  const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  const weeklyHabits = habits.filter(h => h.frequency === 'weekly');
  
  const completedHabitsCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
  const totalTodaysHabits = todaysHabits.length;
  const completionPercentage = totalTodaysHabits > 0 ? (completedHabitsCount / totalTodaysHabits) * 100 : 0;


  const addHabit = async (newHabit: Omit<Habit, 'id' | 'currentValue'>) => {
    if (!user) return;
    try {
        const habitsCollectionRef = collection(db, `users/${user.uid}/habits`);
        const docRef = await addDoc(habitsCollectionRef, newHabit);
        const newHabitFull: Habit = { ...newHabit, id: docRef.id, currentValue: 0 };
        setHabits((prevHabits) => [...prevHabits, newHabitFull]);
    } catch (error) {
        console.error('Error adding habit:', error);
    }
  };

  const updateHabit = async (updatedHabit: Habit) => {
    if (!user) return;
    try {
        const habitDocRef = doc(db, `users/${user.uid}/habits`, updatedHabit.id);
        const { id, currentValue, ...habitData } = updatedHabit;
        await updateDoc(habitDocRef, habitData);
        setHabits(habits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
        setSelectedHabit(null);
    } catch (error) {
        console.error('Error updating habit', error);
    }
  };
  
  const deleteHabit = async (habitId: string) => {
    if (!user) return;
    try {
        const habitDocRef = doc(db, `users/${user.uid}/habits`, habitId);
        await deleteDoc(habitDocRef);
        setHabits(habits.filter(h => h.id !== habitId));
        setSelectedHabit(null);
    } catch (error) {
        console.error('Error deleting habit', error);
    }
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
          isGuest={false}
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

  if (loading) {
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
        isGuest={false}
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
