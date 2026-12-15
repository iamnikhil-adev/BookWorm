"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { BookLoader } from "@/components/BookLoaders";

interface LoadingStepsProps {
  currentStep: string;
  completedSteps: string[];
  estimatedSeconds?: number;
}

export function LoadingSteps({ currentStep, completedSteps, estimatedSeconds }: LoadingStepsProps) {
  return (
    <div role="status" className="flex flex-col items-center rounded-sheet bg-cloth px-6 py-12 text-center text-cloth-fg sm:py-16">
      <BookLoader />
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
      {estimatedSeconds && <p className="mt-3 text-sm opacity-85">About {estimatedSeconds} seconds</p>}
      {completedSteps.length > 0 && (
        <ul className="mt-8 flex flex-col gap-2 text-left text-[15px]">
          {completedSteps.map((step) => (
            <li key={step} className="flex items-center gap-2.5">
              <Check size={16} className="shrink-0" /> {step}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
