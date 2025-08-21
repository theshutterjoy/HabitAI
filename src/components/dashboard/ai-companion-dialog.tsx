
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { AIInsights } from './ai-insights';

interface AICompanionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AICompanionDialog({ open, onOpenChange }: AICompanionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>AI Companion</DialogTitle>
          <DialogDescription>
            Use our AI-powered tools to analyze your habit patterns and receive smart recommendations to help you stay on track.
          </DialogDescription>
        </DialogHeader>
        <div className="pt-4">
          <AIInsights />
        </div>
      </DialogContent>
    </Dialog>
  );
}
