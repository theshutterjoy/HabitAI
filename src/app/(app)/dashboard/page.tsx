
'use client';

import { useState, useEffect } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  habits as initialHabits,
} from '@/lib/placeholder-data';
import { Plus, Sparkles } from 'lucide-react';
import type { Habit, DayOfWeek, DailyProgressRecord, WeeklyProgress } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { subDays, format } from 'date-fns';
import { HabitHistoryDialog } from '@/components/dashboard/habit-history-dialog';
import { HabitTip } from '@/components/dashboard/habit-tip';
import { AICompanionDialog } from '@/components/dashboard/ai-companion-dialog';
import { DailyProgress } from '@/components/dashboard/daily-progress';
import { cn } from '@/lib/utils';


export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isAICompanionOpen, setIsAICompanionOpen] = useState(false);
  const [dailyProgressHistory, setDailyProgressHistory] = useState<DailyProgressRecord[]>([]);
  const [selectedHistoryRecord, setSelectedHistoryRecord] = useState<DailyProgressRecord | null>(null);
  const [userName, setUserName] = useState('Alex');


  useEffect(() => {
    setIsClient(true);
    try {
      const storedHabits = localStorage.getItem('habits');
      const storedHistory = localStorage.getItem('dailyProgressHistory');
      const lastVisit = localStorage.getItem('lastVisit');
      const storedUser = localStorage.getItem('userProfile');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        setUserName(user.firstName || 'Alex');
      }
      
      const today = new Date().toDateString();
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();


      let habitsToLoad: Habit[] = storedHabits ? JSON.parse(storedHabits) : initialHabits;
      let historyToLoad: DailyProgressRecord[] = storedHistory ? JSON.parse(storedHistory) : [];

      if (lastVisit && lastVisit !== today && lastVisit === yesterdayString) {
          const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
          const yesterdayDay = dayMap[yesterday.getDay()];
          
          // Use the habits from yesterday's record for calculation, not the reset ones.
          const existingRecordIndex = historyToLoad.findIndex(r => r.date === yesterdayString);
          const yesterdaysHabitsState = existingRecordIndex > -1 ? historyToLoad[existingRecordIndex].habits : habitsToLoad;

          const activeYesterdaysHabits = yesterdaysHabitsState.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(yesterdayDay)));
          const completedCount = activeYesterdaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
          const totalCount = activeYesterdaysHabits.length;
          const completionPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
          
          const newRecord: DailyProgressRecord = { 
            date: yesterdayString, 
            completionPercentage, 
            completedCount,
            habits: yesterdaysHabitsState 
          };

          if (existingRecordIndex > -1) {
            historyToLoad[existingRecordIndex] = newRecord;
          } else {
            historyToLoad.push(newRecord);
          }
          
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
  const weeklyHabits = habits.filter(h => h.frequency === 'weekly');
  
  const completedHabitsCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
  const totalTodaysHabits = todaysHabits.length;
  const completionPercentage = totalTodaysHabits > 0 ? (completedHabitsCount / totalTodaysHabits) * 100 : 0;

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('habits', JSON.stringify(habits));
      
      const todayString = new Date().toDateString();
      setDailyProgressHistory(prevHistory => {
        const historyCopy = [...prevHistory];
        const todayIndex = historyCopy.findIndex(r => r.date === todayString);
        const newRecord: DailyProgressRecord = { 
          date: todayString, 
          completionPercentage, 
          completedCount: completedHabitsCount,
          habits: habits
        };
        
        if (todayIndex > -1) {
          historyCopy[todayIndex] = newRecord;
        } else {
          historyCopy.push(newRecord);
        }

        const sortedHistory = historyCopy.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        const finalHistory = sortedHistory.slice(-90);

        localStorage.setItem('dailyProgressHistory', JSON.stringify(finalHistory));
        
        return finalHistory;
      });
    }
  }, [habits, isClient, completionPercentage, completedHabitsCount]);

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

  const handleDayClick = (date: string) => {
    const record = dailyProgressHistory.find(r => r.date === date);
    if (record) {
      setSelectedHistoryRecord(record);
    }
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
        <DailyProgress 
          percentage={completionPercentage} 
          history={dailyProgressHistory}
          onDayClick={handleDayClick}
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
       <HabitHistoryDialog 
        record={selectedHistoryRecord}
        onOpenChange={(isOpen) => !isOpen && setSelectedHistoryRecord(null)}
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
              {renderHabitList(todaysHabits, true)}
            </TabsContent>
            <TabsContent value="weekly">
              {renderHabitList(weeklyHabits, false)}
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
