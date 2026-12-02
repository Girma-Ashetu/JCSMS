import { useEffect, useRef, useCallback } from "react";

const IDLE_MS = 15 * 60 * 1000; // AUTH-07: 15 minutes

export default function useIdleLogout(onLogout, enabled = true) {
  const timer = useRef(null);

  const reset = useCallback(() => {
    if (!enabled) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      localStorage.removeItem("jit_token");
      onLogout?.("idle");
    }, IDLE_MS);
  }, [onLogout, enabled]);

  useEffect(() => {
    if (!enabled) return undefined;
    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer.current);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [reset, enabled]);
}
