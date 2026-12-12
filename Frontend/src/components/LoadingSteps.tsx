"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { WormLoader } from "@/components/Worm";

interface LoadingStepsProps {
  currentStep: string;
  completedSteps: string[];
  estimatedSeconds?: number;
}

export function LoadingSteps({ currentStep, completedSteps, estimatedSeconds }: LoadingStepsProps) {
  return (
    <div role="status" className="flex flex-col items-center py-20 text-center">
      <WormLoader className="h-20 w-20" />
      <AnimatePresence mode="wait">
        <motion.p
          key={currentStep}
          initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
          transition={{ duration: 0.25 }}
          className="d3 mt-8"
        >
          {currentStep}
        </motion.p>
      </AnimatePresence>
      {estimatedSeconds && <p className="mt-3 text-sm text-ink-3">About {estimatedSeconds} seconds</p>}
      {completedSteps.length > 0 && (
        <ul className="mt-8 flex flex-col gap-2 text-[15px] text-ink-2">
          {completedSteps.map((step) => (
            <li key={step} className="flex items-center gap-2.5">
              <Check size={16} className="text-good" /> {step}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
