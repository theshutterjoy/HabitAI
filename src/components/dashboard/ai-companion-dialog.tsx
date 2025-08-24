
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AIInsights } from './ai-insights';
import type { Habit, DailyProgressRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

interface AICompanionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habits: Habit[];
  history: DailyProgressRecord[];
}

export function AICompanionDialog({ open, onOpenChange, habits, history }: AICompanionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-w-md mx-4")}>
        <DialogHeader>
          <DialogTitle>AI Companion</DialogTitle>
          <DialogDescription>
            Use our AI-powered tools to analyze your habit patterns and receive smart recommendations to help you stay on track.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-4">
          <AIInsights habits={habits} history={history} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
