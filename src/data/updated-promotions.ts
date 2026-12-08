export const promotionExpiry = 'Акция действует по 31 декабря 2026 года.';
export const biomaterialFeeNote = 'Забор биоматериала оплачивается отдельно.';

export const analysisDiscounts = [
  { label: 'Понедельник–пятница', shortLabel: 'Пн–пт', value: '−10' },
  { label: 'Суббота', shortLabel: 'Суббота', value: '−20' },
  { label: 'Воскресенье', shortLabel: 'Воскресенье', value: '−25' },
];

export const analysisDiscountSummary = analysisDiscounts
  .map(row => `${row.shortLabel} — ${row.value.slice(1)}%`)
  .join('; ');

export const seniorEligibilityNote = 'При предъявлении пенсионного удостоверения. Кроме ортопедии и имплантации.';

export const seniorDiscounts = [
  { label: 'Приём врача', value: '−10' },
  { label: 'УЗИ', value: '−5' },
];

export interface UpdatedPromotion {
  id: number;
  category: string;
  image: string;
  href?: string;
  title: string;
  description: string;
  fullDescription: string;
  details: string[];
}

// Current clinic offers from the leaflet supplied on 8 December 2026.
export const updatedPromotions: Record<number, UpdatedPromotion> = {
  12: {
    id: 12,
    category: 'laboratory',
    image: '/images/slides/3-analizy.webp',
    title: 'Скидки на анализы',
    description: analysisDiscountSummary,
    fullDescription: `Скидка на анализы в клинике «Альтамед-Голицыно»: с понедельника по пятницу — 10%, в субботу — 20%, в воскресенье — 25%. ${biomaterialFeeNote}`,
    details: [...analysisDiscounts.map(row => `${row.label} — скидка ${row.value.slice(1)}%`), biomaterialFeeNote, promotionExpiry],
  },
  1: {
    id: 1,
    category: 'dentistry',
    image: '/images/doctors/doctor banner/5f7a2bdf-c02e-4be9-8d70-20f740761fd2.webp',
    title: 'Профессиональная гигиена полости рта — 4 000 ₽',
    description: 'Фиксированная цена — 4 000 ₽',
    fullDescription: 'Профессиональная гигиена полости рта в клинике «Альтамед-Голицыно» по акционной цене 4 000 ₽.',
    details: ['Профессиональная гигиена полости рта — 4 000 ₽', promotionExpiry],
  },
  9: {
    id: 9,
    category: 'pediatrics',
    image: '/images/doctors/doctor banner/3cd15f11-ac00-4095-afc7-ee19d84b37fe.webp',
    title: 'Приём педиатра — скидка 30%',
    description: 'Скидка 30% на приём педиатра',
    fullDescription: 'Приём педиатра в медицинском центре «Альтамед-Голицыно» со скидкой 30%.',
    details: ['Скидка 30% на приём педиатра', promotionExpiry],
  },
  2: {
    id: 2,
    category: 'dentistry',
    image: '/images/promo/st prom.png',
    title: 'Лечение зубов — скидка 30%',
    description: 'Терапевтическое лечение: скидка 30% по понедельникам и четвергам',
    fullDescription: 'Скидка 30% на терапевтическое лечение зубов в клинике «Альтамед-Голицыно» действует по понедельникам и четвергам.',
    details: ['Скидка 30% на терапевтическое лечение зубов', 'Дни акции: понедельник и четверг', promotionExpiry],
  },
  3: {
    id: 3,
    category: 'dentistry',
    image: '/images/yslugi/implant.webp',
    title: 'Имплант Osstem с установкой — 45 000 ₽',
    description: 'Имплант Osstem + установка — 45 000 ₽. Без формирователя десны.',
    fullDescription: 'Имплант Osstem с установкой в клинике «Альтамед-Голицыно» — 45 000 ₽. Формирователь десны в стоимость не входит.',
    details: ['Имплант Osstem с установкой — 45 000 ₽', 'В стоимость включены имплант и установка', 'Формирователь десны в стоимость не входит', promotionExpiry],
  },
  7: {
    id: 7,
    category: 'consultations',
    image: '/images/slides/2-pensia.webp',
    title: 'Скидки для пенсионеров',
    description: 'Приём врача — скидка 10%; УЗИ — скидка 5%',
    fullDescription: 'Пенсионерам в клинике «Альтамед-Голицыно» предоставляется скидка 10% на приём врача и 5% на УЗИ при предъявлении пенсионного удостоверения.',
    details: ['Скидка 10% на приём врача', 'Скидка 5% на УЗИ', 'При предъявлении пенсионного удостоверения', 'Не действует на ортопедию и имплантацию', promotionExpiry],
  },
};

export const updatedPromotionsBySlug = Object.fromEntries(
  Object.values(updatedPromotions).map(promotion => [`promo-${promotion.id}`, promotion]),
);
