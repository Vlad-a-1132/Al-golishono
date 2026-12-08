import type { Metadata } from 'next';
import Link from 'next/link';
import HomePromotionBanner from '@/components/HomePromotionBanner';
import bannerStyles from '@/components/HomePromotionBanner.module.css';
import AppointmentForm from '@/components/AppointmentForm';
import { homePromotions } from '@/data/home-promotions';

export const metadata: Metadata = {
  title: 'Скидка 10% в день рождения | Альтамед-Голицыно',
  description: 'В день рождения — скидка 10% на все услуги медицинского центра «Альтамед-Голицыно». Акция действует по 31 декабря 2026 года.',
  alternates: { canonical: 'https://altamed-golitsino.ru/promo/birthday' },
  openGraph: {
    title: 'В день рождения — скидка 10% на все услуги',
    description: 'Подарок в ваш день рождения от медицинского центра «Альтамед-Голицыно».',
    url: 'https://altamed-golitsino.ru/promo/birthday',
    images: [{ url: 'https://altamed-golitsino.ru/images/slides/winter-series/birthday-gift.webp', alt: 'Подарок ко дню рождения' }],
  },
};

export default function BirthdayPromotionPage() {
  const promotion = homePromotions.find(item => item.id === 'birthday')!;

  return <div className="bg-white">
    <div className="mx-auto max-w-3xl px-4 py-8 md:py-12">
      <nav aria-label="Хлебные крошки" className="mb-6 flex flex-wrap gap-2 text-sm text-gray-600">
        <Link href="/" className="hover:underline">Главная</Link><span aria-hidden="true">/</span>
        <Link href="/promo" className="hover:underline">Акции</Link><span aria-hidden="true">/</span>
        <span aria-current="page">День рождения</span>
      </nav>
      <h1 className="mb-6 text-2xl font-bold leading-tight text-gray-900 md:text-3xl">В день рождения — скидка 10%</h1>
      <div className={`${bannerStyles.viewport} mx-auto mb-8 max-w-[548px] overflow-hidden rounded-lg`}>
        <HomePromotionBanner promotion={promotion} paused={false} />
      </div>
      <section aria-labelledby="birthday-conditions">
        <h2 id="birthday-conditions" className="mb-4 text-xl font-semibold text-gray-900">Условия акции</h2>
        <ul className="list-disc space-y-3 pl-5 text-base leading-relaxed text-gray-700">
          <li>Скидка 10% на все услуги медицинского центра «Альтамед-Голицыно».</li>
          <li>Скидка предоставляется в день рождения.</li>
          <li>Акция действует по 31 декабря 2026 года.</li>
        </ul>
        <p className="mt-5 text-sm leading-relaxed text-gray-600">Порядок оформления скидки и возможность её сочетания с другими предложениями уточняйте у администратора перед записью.</p>
      </section>
    </div>
    <AppointmentForm />
  </div>;
}
