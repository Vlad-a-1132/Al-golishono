'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ChevronLeft, ChevronRight, Quote, Star, Stethoscope, UserRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { clinicReviewsUrl, homeDoctorReviews } from '@/data/home-doctor-reviews';
import styles from './HomeDoctorReviews.module.css';

function RatingStars({ value, className }: { value: number; className: string }) {
  const stars = Array.from({ length: 5 }, (_, index) => <Star key={index} fill="currentColor" strokeWidth={0} />);
  return <span className={`${styles.stars} ${className}`} role="img" aria-label={`${value} из 5`}>
    <span className={styles.starTrack} aria-hidden="true">{stars}</span>
    <span className={styles.starFill} style={{ width: `${value / 5 * 100}%` }} aria-hidden="true"><span className={styles.starTrack}>{stars}</span></span>
  </span>;
}

export default function HomeDoctorReviews() {
  const [entries, setEntries] = useState(homeDoctorReviews);
  const [current, setCurrent] = useState(0);
  const { isAccessibilityMode } = useAccessibility();
  const pickerRef = useRef<HTMLDivElement>(null);
  const reviewRef = useRef<HTMLElement>(null);
  const shuffled = useRef(false);
  const direction = useRef(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const entry = entries[current];

  useEffect(() => {
    if (shuffled.current || !homeDoctorReviews.length) return;
    shuffled.current = true;
    // Shuffle only after hydration, then keep the queue stable during navigation.
    const queue = [...homeDoctorReviews];
    for (let index = queue.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [queue[index], queue[other]] = [queue[other], queue[index]];
    }
    try {
      const previous = sessionStorage.getItem('altamed-home-review-first');
      if (queue.length > 1 && queue[0].slug === previous) {
        const other = 1 + Math.floor(Math.random() * (queue.length - 1));
        [queue[0], queue[other]] = [queue[other], queue[0]];
      }
      sessionStorage.setItem('altamed-home-review-first', queue[0].slug);
    } catch { /* Storage is optional; the shuffled queue still works. */ }
    setEntries(queue);
  }, []);

  useEffect(() => {
    const picker = pickerRef.current;
    const selected = picker?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!picker || !selected) return;
    if (selected.offsetLeft < picker.scrollLeft || selected.offsetLeft + selected.offsetWidth > picker.scrollLeft + picker.clientWidth) {
      picker.scrollTo({ left: Math.max(0, selected.offsetLeft - (picker.clientWidth - selected.offsetWidth) / 2), behavior: 'auto' });
    }
  }, [current, entries]);

  useEffect(() => {
    if (!direction.current || isAccessibilityMode || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animation = reviewRef.current?.animate([
      { opacity: .35, transform: `translateX(${Math.sign(direction.current) * 16}px)` },
      { opacity: 1, transform: 'translateX(0)' },
    ], { duration: 250, easing: 'cubic-bezier(.2,.6,.3,1)' });
    return () => animation?.cancel();
  }, [entry?.slug, isAccessibilityMode]);

  if (!entry) return null;

  const select = (index: number) => {
    direction.current = Math.sign(index - current);
    setCurrent(index);
  };
  const move = (step: number) => {
    direction.current = step;
    setCurrent(index => (index + step + entries.length) % entries.length);
  };
  const profile = `/doctors/${entry.slug}`;

  return <section id="doctor-reviews" className={styles.block} aria-label="Отзывы пациентов о врачах" aria-roledescription="карусель" data-doctor={entry.slug}>
    <header className={styles.blockHeader}>
      <h2>Отзывы о врачах</h2>
      <a className={styles.clinicRating} href={clinicReviewsUrl} target="_blank" rel="noopener noreferrer" aria-label="Рейтинг клиники 4,7 из 5 на Яндекс Картах">
        <span className={styles.ratingMeta}><span className={styles.ratingLabel}>Рейтинг клиники</span><span className={styles.provider}>Яндекс Карты</span></span>
        <strong>4,7</strong><RatingStars value={4.7} className={styles.clinicStars} />
      </a>
      <div className={styles.arrows}>
        <button type="button" onClick={() => move(-1)} aria-label="Предыдущий отзыв" title="Предыдущий отзыв"><ChevronLeft size={19} aria-hidden="true" /></button>
        <button type="button" onClick={() => move(1)} aria-label="Следующий отзыв" title="Следующий отзыв"><ChevronRight size={19} aria-hidden="true" /></button>
      </div>
    </header>
    <div className={styles.reviewLayout}>
      <aside className={styles.doctorPane}>
        <Link className={styles.portraitLink} href={profile} prefetch={false} aria-label={`Профиль врача: ${entry.doctor}`}>
          <Image className={styles.doctorPhoto} src={entry.photo} alt={entry.doctor} width={142} height={234} sizes="(max-width: 767px) 90px, 142px" style={{ objectPosition: entry.position || '50% 28%' }} />
        </Link>
        <div className={styles.doctorInfo}>
          <span className={styles.doctorLabel}><Stethoscope size={15} aria-hidden="true" />Врач клиники</span>
          <h3 className={styles.doctorName}><Link href={profile} prefetch={false}>{entry.doctor}</Link></h3>
          <p className={styles.specialty}>{entry.specialty}</p>
          <Link className={styles.profileAction} href={profile} prefetch={false}><UserRound size={15} aria-hidden="true" />Профиль врача<ArrowUpRight size={15} aria-hidden="true" /></Link>
        </div>
      </aside>
      <div className={styles.reviewViewport} tabIndex={0} role="group" aria-label={`Отзыв о враче: ${entry.doctor}`}
        onKeyDown={event => {
          if (event.altKey || event.ctrlKey || event.metaKey) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); }
        }}
        onPointerDown={event => {
          if ((event.pointerType === 'touch' || event.pointerType === 'pen') && !(event.target as Element).closest('a,button')) touchStart.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={event => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const dx = event.clientX - start.x;
          const dy = event.clientY - start.y;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) move(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { touchStart.current = null; }}>
        <article className={styles.review} ref={reviewRef}>
          <div className={styles.patientRow}>
            <span className={styles.patientAvatar} aria-hidden="true">{entry.initials}</span>
            <div className={styles.patientMeta}><h3 className={styles.patientName}>{entry.patient}</h3><span className={styles.reviewDate}>{entry.date} · {entry.sourceName}</span></div>
            {entry.rating !== null && <RatingStars value={entry.rating} className={styles.reviewStars} />}
          </div>
          <div className={styles.quoteArea}><Quote className={styles.quoteIcon} size={25} aria-hidden="true" /><blockquote>{entry.quote}</blockquote></div>
          <p className={styles.reviewContext}>{entry.context}</p>
          <a className={styles.reviewSource} href={entry.source} target="_blank" rel="noopener noreferrer" aria-label={`Читать полностью: ${entry.sourceName}`}>Читать полностью<ArrowUpRight size={15} aria-hidden="true" /></a>
        </article>
      </div>
    </div>
    <footer className={styles.blockFooter}>
      <div className={styles.doctorPicker} ref={pickerRef} role="group" aria-label="Выбрать врача для просмотра отзыва">
        {entries.map((doctor, index) => {
          const [surname, firstName, patronymic] = doctor.doctor.split(' ');
          return <button key={doctor.slug} type="button" data-doctor={doctor.slug} aria-pressed={current === index} aria-label={`Отзыв о враче: ${doctor.doctor}`} title={doctor.doctor} onClick={() => select(index)}>
            <Image src={doctor.photo} alt="" width={34} height={34} sizes="34px" style={{ objectPosition: doctor.position || '50% 25%' }} />
            <span>{surname} {firstName[0]}. {patronymic[0]}.</span>
          </button>;
        })}
      </div>
      <div className={styles.footerSource}>
        <span className={styles.counter} aria-live="polite" aria-atomic="true">{String(current + 1).padStart(2, '0')} / {entries.length}<span className={styles.srOnly}>: {entry.doctor}</span></span>
        <a href={clinicReviewsUrl} target="_blank" rel="noopener noreferrer">Отзывы о клинике<ArrowUpRight size={16} aria-hidden="true" /></a>
      </div>
    </footer>
  </section>;
}
