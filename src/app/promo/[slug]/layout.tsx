import { Metadata } from 'next';
import { updatedPromotionsBySlug } from '@/data/updated-promotions';

// Данные акций для генерации статических параметров
export function generateStaticParams() {
  return [
    { slug: 'promo-1' },
    { slug: 'promo-2' },
    { slug: 'promo-3' },
    { slug: 'promo-7' },
    { slug: 'promo-9' },
    { slug: 'promo-10' },
    { slug: 'promo-11' },
    { slug: 'promo-12' },
  ];
}

// Данные акций для генерации метаданных
const promotionsData: Record<string, {
  title: string;
  description: string;
  image?: string;
}> = {
  ...updatedPromotionsBySlug,
  'promo-10': {
    title: 'Лазерная эпиляция: скидки — до 40%',
    description:
      'Лазерная эпиляция в Альтамед Голицыно — скидки до 40%. Уточняйте актуальный прайс и зоны при записи.',
    image: '/images/doctors/doctor banner/8b8366ac-c1bf-4d9e-8f59-1b2305ee0f54.webp',
  },
  'promo-11': {
    title: 'Курс из 10 капельниц — скидка 20%',
    description:
      'Курс капельниц в Альтамед Голицыно: скидка 20%. Нужны направление врача и препараты — оплата отдельно или в курсе уточняется при записи.',
    image: '/images/doctors/doctor banner/873d9451-97ea-48fa-97da-9e78bfabf67e.webp',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const promo = promotionsData[slug] || {
    title: 'Акции и спецпредложения',
    description: 'Акции и спецпредложения медицинского центра Альтамед Голицыно',
  };

  return {
    title: `${promo.title} - Акции | Медицинский центр Альтамед Голицыно`,
    description: promo.description,
    keywords: [
      'акции Альтамед Голицыно',
      'скидки медицинский центр Голицыно',
      'спецпредложения клиники Голицыно',
      promo.title.toLowerCase(),
      'Московская область медицинские акции',
      'Голицыно скидки на услуги'
    ],
    openGraph: {
      title: `${promo.title} - Акции | Альтамед Голицыно`,
      description: promo.description,
      url: `https://altamed-golitsino.ru/promo/${slug}`,
      siteName: 'Альтамед Голицыно',
      images: promo.image ? [
        {
          url: `https://altamed-golitsino.ru${promo.image}`,
          width: 1200,
          height: 630,
          alt: promo.title,
        },
      ] : undefined,
      locale: 'ru_RU',
      type: 'website',
    },
    alternates: {
      canonical: `https://altamed-golitsino.ru/promo/${slug}`,
    },
  };
}

export default function PromoSlugLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

