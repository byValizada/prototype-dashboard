import { useEffect, useRef, useState } from 'react';

export const calm = () =>
  document.documentElement.dataset.motion === 'off' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a number from where it stands to `target`. The first run starts at zero. */
export function useTween(target: number, duration = 900, delay = 0) {
  const [value, setValue] = useState(() => (calm() ? target : 0));
  const current = useRef(value);

  useEffect(() => {
    if (calm()) {
      current.current = target;
      setValue(target);
      return;
    }
    const from = current.current;
    if (from === target) return;
    let frame = 0;
    const start = performance.now() + delay;
    const step = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - start) / duration));
      const next = progress === 1 ? target : from + (target - from) * (1 - (1 - progress) ** 4);
      current.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration, delay]);

  return value;
}

/** The pixel size of an element, so a chart can be drawn without stretching its text. */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setSize({ width: element.clientWidth, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}
