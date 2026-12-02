'use client';

import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { homePromotions } from '@/data/home-promotions';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import HomePromotionBanner from './HomePromotionBanner';
import styles from './HomePromotionBanner.module.css';
import winter from './winter/WinterTheme.module.css';

export default function HomePromotionsSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [reduced, setReduced] = useState(true);
  const { isAccessibilityMode } = useAccessibility();
  const ref = useRef<HTMLDivElement>(null);
  const promotion = homePromotions[current];
  const motionDisabled = reduced || isAccessibilityMode;
  const animationPaused = paused || !visible || hidden || motionDisabled;
  const autoPaused = animationPaused || hovered || focused;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(preference.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    preference.addEventListener('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      preference.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .2), { threshold: [0, .2] });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hovered) return;
    // A modal can cover the carousel without delivering its pointerleave event.
    const clearOutsideHover = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setHovered(false);
    };
    document.addEventListener('mousemove', clearOutsideHover, { passive: true });
    return () => document.removeEventListener('mousemove', clearOutsideHover);
  }, [hovered]);

  useEffect(() => {
    if (autoPaused) return;
    const timer = window.setTimeout(() => setCurrent(index => (index + 1) % homePromotions.length), 8000);
    return () => window.clearTimeout(timer);
  }, [current, autoPaused]);

  return <div ref={ref} className={`${styles.slider} ${winter.promotionFrame} ${winter.posterFrame}`}
    data-autoplay={autoPaused ? 'paused' : 'playing'}
    role="region" aria-roledescription="карусель" aria-label="Акции медицинского центра"
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }} onPointerLeave={() => setHovered(false)}
    onPointerDownCapture={() => setFocused(false)}
    onKeyDownCapture={event => { if (!event.altKey && !event.ctrlKey && !event.metaKey) setFocused(true); }}
    onFocusCapture={event => setFocused(event.target.matches(':focus-visible'))} onBlurCapture={event => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
    }}>
    <div className={styles.viewport}>
      <HomePromotionBanner key={promotion.id} promotion={promotion} paused={animationPaused} />
      <div className={styles.controls} aria-label="Управление слайдами">
        <button type="button" onClick={() => setCurrent(index => (index - 1 + homePromotions.length) % homePromotions.length)} aria-label="Предыдущий слайд" title="Предыдущий слайд" className={styles.iconButton}>
          <ChevronLeft size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <div className={styles.pagination}>
          {homePromotions.map((item, index) => <button key={item.id} type="button" aria-label={`Слайд ${index + 1}`} title={item.title} aria-pressed={index === current} onClick={() => setCurrent(index)}><span /></button>)}
        </div>
        <button type="button" onClick={() => setCurrent(index => (index + 1) % homePromotions.length)} aria-label="Следующий слайд" title="Следующий слайд" className={styles.iconButton}>
          <ChevronRight size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
      <button type="button" onClick={() => setPaused(value => !value)} disabled={motionDisabled}
        aria-label={paused ? 'Продолжить показ слайдов' : 'Приостановить слайдер'} aria-pressed={paused || motionDisabled} className={styles.pauseControl}>
        {paused || motionDisabled ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      </button>
    </div>
    <div className={`${styles.footer} home-slider-footer`}>
      <span>{promotion.footerTitle}</span>
      <Link href={promotion.buttonLink}>{promotion.buttonText}<ArrowUpRight size={14} aria-hidden="true" /></Link>
    </div>
    <span className={styles.srOnly} aria-live={paused || focused ? 'polite' : 'off'} aria-atomic="true">Слайд {current + 1} из {homePromotions.length}: {promotion.title}</span>
  </div>;
}
