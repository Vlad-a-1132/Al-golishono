import { CalendarCheck2 } from 'lucide-react';
import styles from './HolidayClosureNotice.module.css';

const closedDates = [
  { date: '2026-12-31', day: '31', month: 'декабря', year: '2026' },
  { date: '2027-01-01', day: '1', month: 'января', year: '2027' },
  { date: '2027-01-02', day: '2', month: 'января', year: '2027' },
  { date: '2027-01-07', day: '7', month: 'января', year: '2027' },
];

export default function HolidayClosureNotice() {
  return (
    <section className={styles.section} aria-labelledby="holiday-closure-title">
      <div className={styles.notice}>
        <div className={styles.message}>
          <span className={styles.icon} aria-hidden="true">
            <CalendarCheck2 size={27} strokeWidth={1.5} />
          </span>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>Праздничный график</p>
            <h2 id="holiday-closure-title" className={styles.title}>
              В эти дни медцентр не работает
            </h2>
            <p className={styles.description}>Пожалуйста, планируйте визит заранее.</p>
          </div>
        </div>
        <ul className={styles.dates} aria-label="Выходные дни медцентра в Голицыно">
          {closedDates.map(({ date, day, month, year }) => (
            <li key={date} className={styles.date}>
              <time dateTime={date} aria-label={`${day} ${month} ${year} года`}>
                <span className={styles.day}>{day}</span>
                <span className={styles.month}>{month} {year}</span>
              </time>
              <span className={styles.status}>выходной</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
