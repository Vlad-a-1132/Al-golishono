import { analysisDiscounts, seniorDiscounts, updatedPromotions } from './updated-promotions';

export type HomePromotionId = 'kdl' | 'hygiene' | 'pediatrics' | 'laser' | 'infusions' | 'treatment' | 'implantation' | 'laboratory' | 'seniors' | 'birthday';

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
  discountRows?: { label: string; value: string }[];
};

const assets = '/images/slides/winter-series/';

export const homePromotions: HomePromotion[] = [
  { id: 'kdl', title: 'Акции на комплексные исследования KDL', footerTitle: 'Комплексные исследования KDL', buttonText: 'Все исследования', buttonLink: '/promo/kdl', image: '/images/slides/kdl-lab-promotions.png' },
  { id: 'hygiene', title: updatedPromotions[1].title, footerTitle: 'Профессиональная гигиена', buttonText: 'Условия акции', buttonLink: '/promo/promo-1', image: assets + 'hygiene.webp', serviceTag: 'Стоматология', heading: ['Гигиена', 'полости рта'], descriptor: 'Профессиональная чистка', value: '4 000', unit: '₽', note: 'Фиксированная цена' },
  { id: 'pediatrics', title: updatedPromotions[9].title, footerTitle: 'Консультация педиатра', buttonText: 'Условия приёма', buttonLink: '/promo/promo-9', image: assets + 'pediatrics.webp', serviceTag: 'Детское здоровье', heading: ['Приём', 'педиатра'], descriptor: 'Консультация детского врача', value: '−30', unit: '%' },
  { id: 'laser', title: 'Лазерная эпиляция — скидки до 40% на выбранные зоны', footerTitle: 'Лазерная эпиляция', buttonText: 'Зоны и условия', buttonLink: '/promo/promo-10', image: assets + 'laser.webp', serviceTag: 'Косметология', heading: ['Лазерная', 'эпиляция'], descriptor: 'Специальные цены на процедуры', value: '40', unit: '%', note: 'Скидки на выбранные зоны' },
  { id: 'infusions', title: 'Курс из 10 капельниц — скидка 20%, по назначению врача', footerTitle: 'Курс из 10 процедур', buttonText: 'Что входит в курс', buttonLink: '/promo/promo-11', image: assets + 'infusions.webp', serviceTag: 'Процедурный кабинет', heading: ['Курс из 10', 'капельниц'], descriptor: 'Скидка на курс процедур', value: '−20', unit: '%', note: 'По назначению врача' },
  { id: 'treatment', title: updatedPromotions[2].title, footerTitle: 'Понедельник и четверг', buttonText: 'Условия лечения', buttonLink: '/promo/promo-2', image: assets + 'treatment.webp', serviceTag: 'Стоматология', heading: ['Лечение', 'зубов'], descriptor: 'Терапевтическая стоматология', value: '−30', unit: '%', note: 'Понедельник и четверг' },
  { id: 'implantation', title: updatedPromotions[3].title, footerTitle: 'Имплант + установка', buttonText: 'Что входит в цену', buttonLink: '/promo/promo-3', serviceTag: 'Стоматология', heading: ['Имплант', 'Osstem'], descriptor: 'С установкой', value: '45 000', unit: '₽', note: 'Без формирователя десны' },
  { id: 'laboratory', title: updatedPromotions[12].description, footerTitle: 'Забор биоматериала — отдельно', buttonText: 'Условия анализов', buttonLink: '/promo/promo-12', image: assets + 'laboratory.webp', serviceTag: 'Лабораторная диагностика', heading: ['Анализы', 'со скидкой'], discountRows: analysisDiscounts.map(row => ({ label: row.shortLabel, value: row.value })) },
  { id: 'seniors', title: updatedPromotions[7].description, footerTitle: 'По пенсионному удостоверению', buttonText: 'Услуги и исключения', buttonLink: '/promo/promo-7', image: assets + 'seniors.webp', serviceTag: 'Специальные условия', heading: ['Скидки', 'пенсионерам'], descriptor: 'При предъявлении удостоверения', discountRows: seniorDiscounts },
  { id: 'birthday', title: 'В день рождения — скидка 10% на все услуги', footerTitle: 'Подарок в день рождения', buttonText: 'Условия акции', buttonLink: '/promo/birthday', image: assets + 'birthday-gift.webp', serviceTag: 'Наш подарок вам', heading: ['В ваш день', 'рождения'], value: '−10', unit: '%', note: 'На все услуги' },
];
