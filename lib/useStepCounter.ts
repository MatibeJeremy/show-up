import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "steps-history";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

/** Daily totals, e.g. { "2026-12-26": 1200 } */
export function readHistory(): Record<string, number> {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
}

function addStep() {
  const history = readHistory();
  const day = today();
  history[day] = (history[day] ?? 0) + 1;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // Storage is full or blocked
  }
  return history[day];
}

export function useStepCounter() {
  const [steps, setSteps] = useState(0);
  const [tracking, setTracking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") setSteps(readHistory()[today()] ?? 0);
  }, []);

  useEffect(() => {
    if (!tracking) return;
    let gravity = 9.8;
    let ready = true;
    let lastStep = 0;

    const onMotion = (event: DeviceMotionEvent) => {
      const a = event.accelerationIncludingGravity;
      if (a?.x == null || a.y == null || a.z == null) return;
      const size = Math.hypot(a.x, a.y, a.z);
      gravity = gravity * 0.9 + size * 0.1;
      const movement = size - gravity;
      const now = Date.now();
      // A step is a sharp peak. It must settle before the next one counts.
      if (ready && movement > 1.2 && now - lastStep > 300) {
        ready = false;
        lastStep = now;
        setSteps(addStep());
      } else if (movement < 0.3) {
        ready = true;
      }
    };

    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [tracking]);

  /** Must be called from a button press (iPhone requires it). */
  const start = useCallback(async () => {
    if (typeof window === "undefined" || !("DeviceMotionEvent" in window)) {
      setError("This device can't count steps.");
      return;
    }
    const sensor = window.DeviceMotionEvent as unknown as {
      requestPermission?: () => Promise<string>;
    };
    try {
      if (
        sensor.requestPermission &&
        (await sensor.requestPermission()) !== "granted"
      ) {
        setError("Motion access was not allowed.");
        return;
      }
      setError("");
      setTracking(true);
    } catch {
      setError("Couldn't start step counting.");
    }
  }, []);

  const stop = useCallback(() => setTracking(false), []);

  return { steps, tracking, error, start, stop };
}
