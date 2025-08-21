// A one-time service to migrate data from localStorage to Supabase
import type { SupabaseClient, User } from '@supabase/supabase-js';
import type { Habit as LocalHabit, DailyProgressRecord as LocalProgress } from '@/lib/types';
import { formatISO, parse } from 'date-fns';

const MIGRATION_KEY = 'supabase_migration_complete_v1';

// Check if migration has already been completed
function isMigrationDone(): boolean {
  try {
    return localStorage.getItem(MIGRATION_KEY) === 'true';
  } catch (e) {
    // LocalStorage is not available (e.g., in SSR)
    return true;
  }
}

// Set migration as complete
function markMigrationAsDone() {
  localStorage.setItem(MIGRATION_KEY, 'true');
}

// The main migration function
export async function migrateLocalStorageToSupabase(supabase: SupabaseClient, user: User): Promise<boolean> {
  if (isMigrationDone()) {
    return false; // No migration needed
  }
  
  console.log('Starting data migration from localStorage to Supabase...');

  try {
    const localHabitsJSON = localStorage.getItem('habits');
    const localProgressJSON = localStorage.getItem('dailyProgressHistory');

    // 1. Migrate Habits
    if (localHabitsJSON) {
      const localHabits: LocalHabit[] = JSON.parse(localHabitsJSON);
      if (localHabits.length > 0) {
        const habitsToInsert = localHabits.map(h => ({
          // We let Supabase generate the new ID
          user_id: user.id,
          name: h.name,
          icon: h.icon,
          goal: h.goal ?? 1,
          unit: h.unit,
          frequency: h.frequency,
          color: h.color,
          days_of_week: h.daysOfWeek,
        }));
        
        const { error } = await supabase.from('habits').insert(habitsToInsert);
        if (error) throw new Error(`Habit migration failed: ${error.message}`);
        console.log(`${habitsToInsert.length} habits migrated.`);
      }
    }

    // 2. Migrate Daily Progress
    if (localProgressJSON) {
      const localProgress: LocalProgress[] = JSON.parse(localProgressJSON);
      if (localProgress.length > 0) {
         const progressToInsert = localProgress.map(p => {
            const date = parse(p.date, 'EEE MMM dd yyyy', new Date());
            
            // Reconstruct a simplified version of completed habits for the snapshot
            const completed_habits = (p.habits || [])
              .filter(h => h.currentValue >= (h.goal ?? 1))
              .map(h => ({ id: h.id, name: h.name, completed: true }));

            const totalCount = (p.habits || []).length;
            
            return {
                user_id: user.id,
                date: formatISO(date, { representation: 'date' }),
                completed_count: p.completedCount,
                total_count: totalCount,
                completion_percentage: p.completionPercentage,
                completed_habits: completed_habits,
            };
        });

        const { error } = await supabase.from('daily_progress').insert(progressToInsert);
         if (error && error.code !== '23505') { // Ignore unique constraint violations
            throw new Error(`Progress migration failed: ${error.message}`);
        }
        console.log(`${progressToInsert.length} progress records migrated.`);
      }
    }

    // 3. Migrate User Profile (if exists)
     const localProfileJSON = localStorage.getItem('userProfile');
     if (localProfileJSON) {
        const { firstName, lastName } = JSON.parse(localProfileJSON);
        if (firstName || lastName) {
            const { error } = await supabase.from('profiles').update({
                first_name: firstName,
                last_name: lastName,
            }).eq('id', user.id);
             if (error) throw new Error(`Profile migration failed: ${error.message}`);
             console.log('User profile migrated.');
        }
     }


    console.log('Migration successful!');
    markMigrationAsDone();
    return true; // Migration was performed
  } catch (error) {
    console.error('An error occurred during migration:', error);
    // Don't mark as done if it fails, so it can be retried.
    return false;
  }
}
