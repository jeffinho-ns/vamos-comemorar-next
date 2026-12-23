'use client';

import { useEffect, useState } from 'react';

export function useTyping(text: string, run: boolean, speed = 40) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!run) {
      setCount(0);
      return;
    }
    if (count >= text.length) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), speed);
    return () => window.clearTimeout(timer);
  }, [run, count, text.length, speed]);

  return { typed: text.slice(0, count), done: run && count >= text.length };
}

export function useLoop(run: boolean, steps: number[], loop = true) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!run) {
      setStep(0);
      return;
    }
    if (step >= steps.length) {
      if (!loop) return;
      const restart = window.setTimeout(() => setStep(0), 0);
      return () => window.clearTimeout(restart);
    }
    const timer = window.setTimeout(() => setStep((s) => s + 1), steps[step]);
    return () => window.clearTimeout(timer);
  }, [run, step, steps, loop]);

  return step;
}
