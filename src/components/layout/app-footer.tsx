
import { BrainCircuit } from 'lucide-react';

export function AppFooter() {
  return (
    <footer className="mt-8 -mx-4 md:-mx-6 lg:-mx-8">
        <div className="bg-muted/50 p-6 flex items-center justify-center gap-2">
            <BrainCircuit className="w-8 h-8 text-primary" />
            <div>
                <h3 className="font-semibold">HabitAI</h3>
                <p className="text-sm text-muted-foreground">Your journey to self-improvement, one habit at a time.</p>
            </div>
        </div>
    </footer>
  );
}
