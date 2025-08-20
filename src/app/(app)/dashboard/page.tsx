
'use client';

import { useState, useEffect } from 'react';
import { AddHabitSheet } from '@/components/dashboard/add-habit-sheet';
import { EditHabitSheet } from '@/components/dashboard/edit-habit-sheet';
import { AIInsights } from '@/components/dashboard/ai-insights';
import { HabitCard } from '@/components/dashboard/habit-card';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  habits as initialHabits,
  weeklyProgressData,
} from '@/lib/placeholder-data';
import { Lightbulb, Plus } from 'lucide-react';
import type { Habit, DayOfWeek } from '@/lib/types';
import { generateHabitTip as generateHabitTipFlow } from '@/ai/flows/generate-habit-tip';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TodayProgressCircle } from '@/components/dashboard/today-progress-circle';


export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const [tip, setTip] = useState('');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
    try {
      const storedHabits = localStorage.getItem('habits');
      const lastVisit = localStorage.getItem('lastVisit');
      const today = new Date().toDateString();

      let habitsToLoad: Habit[] = storedHabits ? JSON.parse(storedHabits) : initialHabits;

      if (lastVisit !== today) {
        habitsToLoad = habitsToLoad.map(habit => 
          habit.frequency === 'daily' ? { ...habit, currentValue: 0 } : habit
        );
        localStorage.setItem('lastVisit', today);
      }
      
      setHabits(habitsToLoad);
    } catch (error) {
        console.error("Failed to parse habits from localStorage", error);
        setHabits(initialHabits);
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('habits', JSON.stringify(habits));
    }
  }, [habits, isClient]);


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
  
  const dayMap: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayDay = isClient ? dayMap[new Date().getDay()] : 'sun';

  const todaysHabits = habits.filter(h => h.frequency === 'daily' || (h.frequency === 'weekly' && h.daysOfWeek?.includes(todayDay)));
  const weeklyHabits = habits.filter(h => h.frequency === 'weekly');
  
  const completedHabitsCount = todaysHabits.filter(h => h.currentValue >= (h.goal ?? 1)).length;
  const totalTodaysHabits = todaysHabits.length;
  const completionPercentage = totalTodaysHabits > 0 ? (completedHabitsCount / totalTodaysHabits) * 100 : 0;


  const renderHabitList = (habitList: Habit[], isTodayView: boolean) => {
    if (!isClient) return <p>Loading habits...</p>;

    const habitGrid = (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-6">
        {habitList.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            onEdit={() => setSelectedHabit(habit)}
            onToggleComplete={toggleHabitCompletion}
          />
        ))}
      </div>
    );
    
    if (habitList.length === 0) {
      return (
        <p className="text-muted-foreground col-span-full mt-4">
          No habits to display for this view.
        </p>
      );
    }
    
    if (isTodayView) {
      return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mt-6">
          <div className="lg:col-span-1">
             <TodayProgressCircle percentage={completionPercentage} />
          </div>
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {habitList.map((habit) => (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  onEdit={() => setSelectedHabit(habit)}
                  onToggleComplete={toggleHabitCompletion}
                />
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mt-6">
        {habitList.map((habit) => (
          <HabitCard 
            key={habit.id} 
            habit={habit} 
            onEdit={() => setSelectedHabit(habit)}
            onToggleComplete={toggleHabitCompletion}
          />
        ))}
      </div>
    )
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
        <div className="grid gap-6 md:gap-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Welcome, Alex</h1>
              <p className="text-muted-foreground flex items-center gap-2 mt-1">
                <Lightbulb className="w-4 h-4 text-accent" />
                <span>{tip || 'Loading tip...'}</span>
              </p>
            </div>
              <Button size="lg" className="hidden md:flex" onClick={() => setIsAddSheetOpen(true)}>
                  <Plus className="mr-2 h-5 w-5" />
                  Add New Habit
              </Button>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Weekly Consistency</CardTitle>
              </CardHeader>
              <CardContent>
                <ProgressChart data={weeklyProgressData} />
              </CardContent>
            </Card>
            <AIInsights />
          </div>
          
          {/* Floating Action Button for Mobile */}
          <Button className="md:hidden fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg z-50" onClick={() => setIsAddSheetOpen(true)}>
              <Plus className="h-8 w-8" />
              <span className="sr-only">Add New Habit</span>
          </Button>
        </div>
      </>
  );
}
