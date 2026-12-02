'use client';

import type { HomePromotion } from '@/data/home-promotions';
import styles from './HomePromotionBanner.module.css';

export default function HomePromotionBanner({ promotion, paused }: { promotion: HomePromotion; paused: boolean }) {
  const { id } = promotion;
  if (id === 'kdl') {
    return <article className={`${styles.creative} ${styles.kdl}`} data-promotion={id} aria-label={promotion.title}>
      <img className={styles.kdlPhoto} src={promotion.image} alt={promotion.title} fetchPriority="high" />
      <p className={styles.kdlAccessible}>{promotion.title}</p>
    </article>;
  }

  return <article className={`${styles.creative} ${styles[id]}`} data-promotion={id} data-paused={paused} aria-label={promotion.title}>
    {promotion.image && <img className={styles.scenePhoto} src={promotion.image} alt="" decoding="async" />}
    {id === 'implantation' && <div className={styles.implantObject} aria-hidden="true"><div className={styles.implantAxis}>
      <img className={styles.implantFixture} src="/images/slides/winter-series/fixture.webp" alt="" />
      <img className={styles.implantAbutment} src="/images/slides/winter-series/abutment.webp" alt="" />
      <img className={styles.implantCrown} src="/images/slides/winter-series/crown.webp" alt="" />
      <div className={styles.implantGlint} />
    </div></div>}
    {id === 'infusions' && <div className={styles.infusionDrop} aria-hidden="true" />}
    <div className={styles.bannerBrand}>Альтамед-Голицыно <span>Голицыно · Советская, 58</span></div>
    <div className={styles.copy}>
      <p className={styles.serviceTag}>{promotion.serviceTag}</p>
      <h2 className={styles.heading}>{promotion.heading?.[0]}<br />{promotion.heading?.[1]}</h2>
      {promotion.descriptor && <p className={styles.descriptor}>{promotion.descriptor}</p>}
      {id === 'laboratory' ? <div className={`${styles.offer} ${styles.weekly}`}>
        <div className={styles.weeklyRow}><small>Вторник, пятница</small><strong>−20<span>%</span></strong></div>
        <div className={styles.weeklyRow}><small>Воскресенье</small><strong>−25<span>%</span></strong></div>
      </div> : <div className={styles.offer}>
        {id === 'pediatrics' && <small className={styles.discountWord}>Скидка на приём</small>}
        <strong>{id === 'laser' && <span className={styles.qualifier}>до </span>}{promotion.value}<span>{promotion.unit === '₽' ? ' ₽' : promotion.unit}</span></strong>
        {id === 'implantation' ? <small><del>58 800 ₽</del><span>Цена по акции</span></small> : promotion.note && <small>{promotion.note}</small>}
      </div>}
    </div>
    {id === 'hygiene' && <div className={styles.priceRule} aria-hidden="true" />}
    <p className={styles.medicalNote}>Есть противопоказания. Нужна консультация специалиста.</p>
  </article>;
}
