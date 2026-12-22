"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/ui/icon";
import type { ThemeEffect } from "@/config/themes";

type RunningEffect = { effect: ThemeEffect; colors: string[] };

const reducedMotion = "(prefers-reduced-motion: reduce)";
let pausedByVisitor = false;

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function wantsQuiet(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return window.matchMedia(reducedMotion).matches || Boolean(connection?.saveData);
}

function activeEffect(): RunningEffect | null {
  const style = getComputedStyle(document.documentElement);
  const effect = style.getPropertyValue("--site-effect").trim();
  if (effect !== "snow" && effect !== "confetti" && effect !== "petals") return null;
  return { effect, colors: style.getPropertyValue("--site-effect-colors").trim().split(/\s+/) };
}

export function ThemeEffects() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const quiet = useSyncExternalStore(subscribeToMotion, wantsQuiet, () => true);
  const [running, setRunning] = useState<RunningEffect | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (quiet) return;
    const frame = requestAnimationFrame(() => {
      setRunning(activeEffect());
      setPaused(pausedByVisitor);
    });
    return () => cancelAnimationFrame(frame);
  }, [quiet]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!running || !canvas || paused || quiet) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void import("@/lib/themes/falling").then(({ startFalling }) => {
      if (!cancelled) stop = startFalling(canvas, running.effect, running.colors);
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [running, paused, quiet]);

  if (!running || quiet) return null;
  return (
    <div className="theme-effects">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 size-full"
      />
      <button
        type="button"
        onClick={() => {
          pausedByVisitor = !paused;
          setPaused(!paused);
        }}
        className="fixed bottom-20 left-3 z-20 grid size-11 place-items-center rounded-md border border-grey-500 bg-paper lg:bottom-4"
      >
        <Icon name={paused ? "play" : "pause"} />
        <span className="sr-only">{paused ? "Pornește animația" : "Oprește animația"}</span>
      </button>
    </div>
  );
}
