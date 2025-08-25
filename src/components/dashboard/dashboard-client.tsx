
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Plus, Sparkles, Loader2, BrainCircuit } from 'lucide-react';
import type { Habit, DayOfWeek, DailyProgressRecord, WeeklyProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { subDays, format, parseISO, startOfDay, formatISO, getDay } from 'date-fns';
import { HabitHistoryDialog } from '@/components/dashboard/habit-history-dialog';
import { AICompanionDialog } from '@/components/dashboard/ai-companion-dialog';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import { db } from '@/lib/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { WeeklyAssistant } from '@/components/dashboard/weekly-assistant';
import { Separator } from '../ui/separator';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';

interface StoredData {
  habits: Habit[];
  history: DailyProgressRecord[];
  lastVisitDate?: string; // YYYY-MM-DD
}

const today = startOfDay(new Date());
const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function DashboardClient() {
  const router = useRouter();
  const { user } = useAuth();
  const [userName, setUserName] = useState('there');
  const [loading, setLoading] = useState(true);
  
  const [habits, setHabits] = useState<Habit[]>([]);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);
  
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAICompanionOpen, setIsAICompanionOpen] = useState(false);
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<DailyProgressRecord | null>(null);
  const [currentDate, setCurrentDate] = useState('');
  
  const hasLoaded = useRef(false);

  useEffect(() => {
    setCurrentDate(format(new Date(), 'MMM d, yyyy'));
  }, []);

  const loadLocalData = useCallback((userId: string) => {
    const storedData = localStorage.getItem(`habits_${userId}`);
    const todayISO = formatISO(new Date(), { representation: 'date' });

    if (storedData) {
      const data: StoredData = JSON.parse(storedData);
      
      if (data.lastVisitDate !== todayISO) {
        // New day, reset habit progress
        const resetHabits = data.habits.map(habit => ({ ...habit, currentValue: 0 }));
        setHabits(resetHabits);
        setDailyProgressHistory(data.history || []);
        // Save the reset state immediately
        saveLocalData(userId, { habits: resetHabits, history: data.history || [], lastVisitDate: todayISO });
      } else {
        setHabits(data.habits || []);
        setDailyProgressHistory(data.history || []);
      }
    } else {
      setHabits([]);
      setDailyProgressHistory([]);
    }
  }, []);

  const saveLocalData = useCallback((userId: string, data: Omit<StoredData, 'lastVisitDate'>) => {
     const todayISO = formatISO(new Date(), { representation: 'date' });
     const dataToStore: StoredData = { ...data, lastVisitDate: todayISO };
     localStorage.setItem(`habits_${userId}`, JSON.stringify(dataToStore));
  }, []);
  
  useEffect(() => {
    const fetchUserData = async () => {
        if (user) {
            const profileDocRef = doc(db, 'users', user.uid);
            const profileSnap = await getDoc(profileDocRef);
            setUserName(profileSnap.exists() ? profileSnap.data().firstName || 'there' : 'there');
            loadLocalData(user.uid);
            hasLoaded.current = true;
        }
        setLoading(false);
    }
    fetchUserData();
  }, [user, loadLocalData]);


  useEffect(() => {
    if (user && hasLoaded.current) {
      saveLocalData(user.uid, { habits, history: dailyProgressHistory });
    }
  }, [habits, dailyProgressHistory, user, saveLocalData]);


  const todayDay = dayMap[getDay(today)];
  const getTodaysHabits = (habitList: Habit[]) => habitList.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  const getWeeklyHabits = (habitList: Habit[]) => habitList.filter(h => h.frequency === 'weekly');
  
  const todayProgress = dailyProgressHistory.find(r => r.date === formatISO(today, { representation: 'date' }));
  const completionPercentage = todayProgress?.completionPercentage ?? 0;

  const addHabit = (newHabitData: Omit<Habit, 'id' | 'currentValue'>) => {
    const newHabit: Habit = {
      ...newHabitData,
      id: new Date().toISOString() + Math.random().toString(),
      currentValue: 0,
    };
    setHabits(prevHabits => [...prevHabits, newHabit]);
  };

  const updateHabit = (updatedHabit: Habit) => {
    setHabits(prevHabits => prevHabits.map(h => h.id === updatedHabit.id ? updatedHabit : h));
    setSelectedHabit(null);
  };
  
  const deleteHabit = (habitId: string) => {
    setHabits(prevHabits => prevHabits.filter(h => h.id !== habitId));
    setSelectedHabit(null);
  };

  const toggleHabitCompletion = (habitId: string, isComplete: boolean) => {
    let updatedHabits: Habit[] = [];

    setHabits(currentHabits => {
        updatedHabits = currentHabits.map(h => {
            if (h.id === habitId) {
                return { ...h, currentValue: isComplete ? (h.goal ?? 1) : 0 };
            }
            return h;
        });
        return updatedHabits;
    });

    setDailyProgressHistory(prevHistory => {
        const todayDateISO = formatISO(today, { representation: 'date' });
        
        const todaysHabitsForCalc = updatedHabits.filter(h => 
            h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay))
        );
        const completedCount = todaysHabitsForCalc.filter(h => h.currentValue >= (h.goal ?? 1)).length;
        const totalCount = todaysHabitsForCalc.length;
        const newCompletionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

        const completed_habits = todaysHabitsForCalc.reduce((acc, habit) => {
            acc[habit.id] = {
                name: habit.name,
                currentValue: habit.currentValue,
                goal: habit.goal ?? 1,
            };
            return acc;
        }, {} as StoredData['history'][0]['completed_habits']);

        const newHistory = [...prevHistory];
        const existingRecordIndex = newHistory.findIndex(r => r.date === todayDateISO);

        const newTodayRecord: DailyProgressRecord = {
            date: todayDateISO,
            completed_habits,
            completedCount,
            totalCount,
            completionPercentage: newCompletionPercentage,
        };

        if (existingRecordIndex !== -1) {
            newHistory[existingRecordIndex] = newTodayRecord;
        } else {
            newHistory.push(newTodayRecord);
        }
        
        return newHistory.sort((a, b) => a.date.localeCompare(b.date));
    });
  };

  const handleDayClick = (date: string) => {
    const record = dailyProgressHistory.find(r => r.date === date);
    if (record) {
      setSelectedHistoryRecord(record);
    } else {
       setSelectedHistoryRecord({
         date: date,
         completed_habits: {},
         completedCount: 0,
         totalCount: 0,
         completionPercentage: 0
       });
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
          key={completionPercentage}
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
        <AICompanionDialog 
            open={isAICompanionOpen} 
            onOpenChange={setIsAICompanionOpen}
            habits={habits}
            history={dailyProgressHistory}
        />
        <div className="grid gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome, {userName}</h1>
              {currentDate && <p className="text-muted-foreground mt-2 text-sm">Today is {currentDate}</p>}
            </div>
             <div className="flex items-center gap-2">
                <div className="hidden md:block p-0.5 rounded-md bg-ai-gradient">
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
              {renderHabitList(getTodaysHabits(habits), true, 'Today\'s')}
            </TabsContent>
            <TabsContent value="weekly">
              {renderHabitList(getWeeklyHabits(habits), false, 'Weekly')}
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-1 gap-6 md:gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Consistency</CardTitle>
                <CardDescription>Number of habits completed each day this week.</CardDescription>
              </CardHeader>
              <CardContent>
                <ProgressChart data={weeklyChartData} />
                {(
                  <>
                    <Separator className="my-6" />
                    <WeeklyAssistant habits={habits} history={dailyProgressHistory} />
                  </>
                )}
              </CardContent>
              <CardFooter className="flex items-center gap-2 border-t pt-6">
                  <BrainCircuit className="w-8 h-8 text-primary" />
                  <div>
                      <h3 className="font-semibold">HabitAI</h3>
                      <p className="text-sm text-muted-foreground">Your journey to self-improvement, one habit at a time.</p>
                  </div>
              </CardFooter>
            </Card>
          </div>
          
          {/* Floating Action Buttons for Mobile */}
          <div className="md:hidden fixed bottom-20 right-6 z-50 flex flex-col items-center gap-4">
               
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
