'use client';

import { Snowflake } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import styles from './Snowfall.module.css';

const INTRO_DURATION = 20000;
const PREFERENCE_KEY = 'altamed-snow-enabled';
const positions = [2.5, 97.5, 5, 95, 1, 99, 7, 93, 3.8, 96.2, 1.8, 98.2, 6, 94, 4.4, 95.6];

export default function Snowfall() {
  const { isAccessibilityMode } = useAccessibility();
  const [enabled, setEnabled] = useState(false);
  const [finished, setFinished] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(true);
  const layer = useRef<HTMLDivElement>(null);
  const remaining = useRef(INTRO_DURATION);
  const running = enabled && !finished && visible && !hidden && !reduced && !isAccessibilityMode;

  useEffect(() => {
    try { setEnabled(localStorage.getItem(PREFERENCE_KEY) !== 'false'); }
    catch { setEnabled(true); }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(preference.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (layer.current?.parentElement) observer.observe(layer.current.parentElement);
    preference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    // Count only time when the introductory snow is actually visible.
    const budget = remaining.current;
    const started = performance.now();
    const timer = window.setTimeout(() => setFinished(true), budget);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(0, budget - (performance.now() - started));
    };
  }, [running]);

  const toggle = () => {
    const next = !enabled;
    if (next) {
      remaining.current = INTRO_DURATION;
      setFinished(false);
    }
    setEnabled(next);
    try { localStorage.setItem(PREFERENCE_KEY, String(next)); } catch { /* Preference storage is optional. */ }
  };
  const label = enabled ? 'Отключить снег' : 'Включить снег';

  return <>
    <div ref={layer} className={styles.snowfall} aria-hidden="true" data-snowfall data-enabled={enabled} data-running={running} data-finished={finished}>
      {positions.map((left, index) => <span key={index} style={{
        '--flake-left': `${left}%`,
        '--flake-mobile-left': `${[1.8, 98.2, 2.8, 97.2][index % 4]}%`,
        '--flake-size': `${12 + index % 3 * 2}px`,
        '--flake-duration': `${18 + index % 5 * 2}s`,
        '--flake-delay': `${index * -2.7}s`,
        '--flake-drift': `${index % 2 ? -3 : 3}px`,
        '--flake-opacity': .4 + index % 3 * .06,
      } as CSSProperties} />)}
    </div>
    <button className={styles.toggle} type="button" onClick={toggle} aria-label={label} title={label} aria-pressed={enabled} hidden={isAccessibilityMode || reduced}>
      <Snowflake size={17} strokeWidth={1.6} aria-hidden="true" />
    </button>
  </>;
}

