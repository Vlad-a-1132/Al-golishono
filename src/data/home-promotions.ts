export type HomePromotionId = 'kdl' | 'hygiene' | 'pediatrics' | 'laser' | 'infusions' | 'treatment' | 'implantation' | 'laboratory' | 'seniors';

export type HomePromotion = {
  id: HomePromotionId;
  title: string;
  footerTitle: string;
  buttonText: string;
  buttonLink: string;
  image?: string;
  serviceTag?: string;
  heading?: [string, string];
  descriptor?: string;
  value?: string;
  unit?: string;
  note?: string;
};

const assets = '/images/slides/winter-series/';

export const homePromotions: HomePromotion[] = [
  { id: 'kdl', title: 'Акции на комплексные исследования KDL', footerTitle: 'Комплексные исследования KDL', buttonText: 'Все исследования', buttonLink: '/promo/kdl', image: '/images/slides/kdl-lab-promotions.png' },
  { id: 'hygiene', title: 'Профессиональная гигиена полости рта — 4 600 ₽', footerTitle: 'Профессиональная гигиена', buttonText: 'Условия акции', buttonLink: '/promo/promo-1', image: assets + 'hygiene.webp', serviceTag: 'Стоматология', heading: ['Гигиена', 'полости рта'], descriptor: 'Профессиональная чистка', value: '4 600', unit: '₽', note: 'Фиксированная цена' },
  { id: 'pediatrics', title: 'Приём педиатра — скидка 20%', footerTitle: 'Консультация педиатра', buttonText: 'Условия приёма', buttonLink: '/promo/promo-9', image: assets + 'pediatrics.webp', serviceTag: 'Детское здоровье', heading: ['Приём', 'педиатра'], descriptor: 'Консультация детского врача', value: '−20', unit: '%' },
  { id: 'laser', title: 'Лазерная эпиляция — скидки до 40% на выбранные зоны', footerTitle: 'Лазерная эпиляция', buttonText: 'Зоны и условия', buttonLink: '/promo/promo-10', image: assets + 'laser.webp', serviceTag: 'Косметология', heading: ['Лазерная', 'эпиляция'], descriptor: 'Специальные цены на процедуры', value: '40', unit: '%', note: 'Скидки на выбранные зоны' },
  { id: 'infusions', title: 'Курс из 10 капельниц — скидка 20%, по назначению врача', footerTitle: 'Курс из 10 процедур', buttonText: 'Что входит в курс', buttonLink: '/promo/promo-11', image: assets + 'infusions.webp', serviceTag: 'Процедурный кабинет', heading: ['Курс из 10', 'капельниц'], descriptor: 'Скидка на курс процедур', value: '−20', unit: '%', note: 'По назначению врача' },
  { id: 'treatment', title: 'Терапевтическое лечение зубов — скидка 20%', footerTitle: 'Терапевтическое лечение', buttonText: 'Условия лечения', buttonLink: '/promo/promo-2', image: assets + 'treatment.webp', serviceTag: 'Стоматология', heading: ['Лечение', 'зубов'], descriptor: 'Терапевтическая стоматология', value: '−20', unit: '%', note: 'На терапевтическое лечение' },
  { id: 'implantation', title: 'Имплантация зубов — 41 160 ₽, скидка 30%', footerTitle: 'Имплантация зубов', buttonText: 'Что входит в цену', buttonLink: '/promo/promo-3', serviceTag: 'Стоматология · скидка 30%', heading: ['Имплантация', 'зубов'], descriptor: 'Обсудите план с имплантологом', value: '41 160', unit: '₽' },
  { id: 'laboratory', title: 'Анализы: вторник и пятница — 20%, воскресенье — 25%', footerTitle: 'Скидка зависит от дня', buttonText: 'Условия анализов', buttonLink: '/promo/promo-12', image: assets + 'laboratory.webp', serviceTag: 'Лабораторная диагностика', heading: ['Анализы', 'со скидкой'] },
  { id: 'seniors', title: 'Пенсионерам: скидка 10% на приём врача, УЗИ и анализы', footerTitle: 'Льготные условия', buttonText: 'Услуги и исключения', buttonLink: '/promo/promo-7', image: assets + 'seniors.webp', serviceTag: 'Специальные условия', heading: ['Скидки', 'пенсионерам'], descriptor: 'При предъявлении удостоверения', value: '−10', unit: '%', note: 'Приём врача · УЗИ · анализы' },
];
