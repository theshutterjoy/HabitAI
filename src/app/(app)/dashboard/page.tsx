
'use client';

import { useState, useEffect } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  habits as initialHabits,
} from '@/lib/placeholder-data';
import { Lightbulb, Plus, Sparkles } from 'lucide-react';
import type { Habit, DayOfWeek, DailyProgressRecord, WeeklyProgress } from '@/lib/types';
import { generateHabitTip as generateHabitTipFlow } from '@/ai/flows/generate-habit-tip';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { subDays, format } from 'date-fns';


export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const [tip, setTip] = useState('');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAiSheetOpen, setIsAiSheetOpen] = useState(false);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedHabits = localStorage.getItem('habits');
      const storedHistory = localStorage.getItem('dailyProgressHistory');
      const lastVisit = localStorage.getItem('lastVisit');
      const today = new Date().toDateString();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();


      let habitsToLoad: Habit[] = storedHabits ? JSON.parse(storedHabits) : initialHabits;
      let historyToLoad: DailyProgressRecord[] = storedHistory ? JSON.parse(storedHistory) : [];

      if (lastVisit && lastVisit !== today && lastVisit === yesterdayString) {
          // Calculate yesterday's progress before resetting habits
          const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
          const yesterdayDay = dayMap[yesterday.getDay()];
          const yesterdaysHabits = habitsToLoad.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(yesterdayDay)));
          const completedCount = yesterdaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
          const totalCount = yesterdaysHabits.length;
          const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
          
          const existingRecordIndex = historyToLoad.findIndex(r => r.date === yesterdayString);
          const newRecord: DailyProgressRecord = { date: yesterdayString, completionPercentage, completedCount };

          if (existingRecordIndex > -1) {
            historyToLoad[existingRecordIndex] = newRecord;
          } else {
            historyToLoad.push(newRecord);
          }
          
          // Keep history for the last 90 days
          historyToLoad = historyToLoad.slice(-90);
          setDailyProgressHistory(historyToLoad);
          localStorage.setItem('dailyProgressHistory', JSON.stringify(historyToLoad));
      }
      
      if (lastVisit !== today) {
        habitsToLoad = habitsToLoad.map(habit => 
          ({ ...habit, currentValue: 0 })
        );
        localStorage.setItem('lastVisit', today);
      }
      
      setHabits(habitsToLoad);
      // Initialize with history from storage, today's record will be added/updated in the next effect
      if (storedHistory) {
        setDailyProgressHistory(JSON.parse(storedHistory));
      }

    } catch (error) {
        console.error("Failed to parse data from localStorage", error);
        setHabits(initialHabits);
    }
  }, []);

  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayDay = isClient ? dayMap[new Date().getDay()] : 'sun';

  const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  
  const completedHabitsCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
  const totalTodaysHabits = todaysHabits.length;
  const completionPercentage = totalTodaysHabits > 0 ? (completedHabitsCount / totalTodaysHabits) * 100 : 0;

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('habits', JSON.stringify(habits));
      
      // Update today's progress in history whenever habits change
      const todayString = new Date().toDateString();
      setDailyProgressHistory(prevHistory => {
        const historyCopy = [...prevHistory];
        const todayIndex = historyCopy.findIndex(r => r.date === todayString);
        const newRecord = { date: todayString, completionPercentage, completedCount: completedHabitsCount };
        
        if (todayIndex > -1) {
          historyCopy[todayIndex] = newRecord;
        } else {
          historyCopy.push(newRecord);
        }

        // Save the updated history to localStorage
        localStorage.setItem('dailyProgressHistory', JSON.stringify(historyCopy.slice(-90)));
        
        return historyCopy.slice(-90);
      });
    }
  }, [habits, isClient, completionPercentage, completedHabitsCount]);


  useEffect(() => {
    async function getTip() {
      const { tip } = await generateHabitTipFlow();
      setTip(tip);
    }
    getTip();
  }, []);

  const addHabit = (newHabit: Omit<Habit, 'id' | 'currentValue'>) => {
    const habitToAdd: Habit = {
      ...newHabit,
      id: Date.now().toString(),
      currentValue: 0,
    };
    setHabits((prevHabits) => [...prevHabits, habitToAdd]);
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
  
  const renderHabitList = (habitList: Habit[], isTodayView: boolean) => {
    if (!isClient) return <p>Loading habits...</p>;
    
    if (habitList.length === 0) {
      return (
        <p className="text-muted-foreground col-span-full mt-4">
          No habits to display for this view.
        </p>
      );
    }
    
    if (isTodayView) {
      return (
        <>
        <DailyProgress percentage={completionPercentage} history={dailyProgressHistory} />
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
        const dateString = date.toDateString();
        const record = dailyProgressHistory.find(r => r.date === dateString);
        return {
            date: date.toISOString(),
            day: format(date, 'E'),
            value: record?.completedCount ?? 0,
        };
    }).reverse();

  return (
    <>
      <AddHabitSheet onAddHabit={addHabit} open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen} />
      <EditHabitSheet 
        habit={selectedHabit}
        onUpdateHabit={updateHabit}
        onDeleteHabit={deleteHabit}
        onOpenChange={(isOpen) => !isOpen && setSelectedHabit(null)}
      />
      <Dialog open={isAiSheetOpen} onOpenChange={setIsAiSheetOpen}>
        <DialogContent className="max-w-md">
           <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
                <Sparkles className="text-accent" />
                AI Assistant
            </DialogTitle>
            <DialogDescription>
                Get personalized insights and recommendations.
            </DialogDescription>
          </DialogHeader>
          <AIInsights />
        </DialogContent>
      </Dialog>
        <div className="grid gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome, Alex</h1>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Lightbulb className="w-4 h-4 text-accent" />
                <span>{tip || 'Loading tip...'}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="lg" className={cn(
                  "hidden md:inline-flex relative p-0.5 overflow-hidden rounded-md group",
                  "bg-transparent text-foreground"
                )} onClick={() => setIsAiSheetOpen(true)}>
                  <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-ai-gradient group-hover:animate-[spin_2s_linear_infinite]" />
                  <div className="inline-flex h-full w-full items-center justify-center rounded-[calc(theme(borderRadius.md)-2px)] bg-background px-8 py-2.5 text-sm font-medium backdrop-blur-3xl">
                    <Sparkles className="mr-2 h-5 w-5" />
                    AI Assistant
                  </div>
              </Button>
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
              {renderHabitList(todaysHabits, true)}
            </TabsContent>
            <TabsContent value="weekly">
              {renderHabitList(habits, false)}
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
              <Button 
                className="h-14 w-14 rounded-full shadow-lg relative p-0.5 overflow-hidden group bg-transparent text-foreground" 
                onClick={() => setIsAiSheetOpen(true)}
              >
                  <span className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-ai-gradient group-hover:animate-[spin_2s_linear_infinite]" />
                  <div className="inline-flex h-full w-full items-center justify-center rounded-full bg-background backdrop-blur-3xl">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <span className="sr-only">AI Assistant</span>
              </Button>
              <Button className="h-16 w-16 rounded-full shadow-lg" onClick={() => setIsAddSheetOpen(true)}>
                  <Plus className="h-8 w-8" />
                  <span className="sr-only">Add New Habit</span>
              </Button>
          </div>
        </div>
      </>
  );

    