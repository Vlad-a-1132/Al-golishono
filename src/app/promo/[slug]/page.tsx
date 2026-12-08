"use client";

import Link from "next/link";
import { updatedPromotions, promotionExpiry, seniorDiscounts, seniorEligibilityNote } from "@/data/updated-promotions";
import { useParams } from "next/navigation";
import AppointmentForm from '@/components/AppointmentForm';


export default function PromoDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;

  // Данные акций
  const promotions = [
    updatedPromotions[12],
    updatedPromotions[1],
    updatedPromotions[9],
    {
      id: 10,
      category: "cosmetology",
      image: "/images/doctors/doctor banner/8b8366ac-c1bf-4d9e-8f59-1b2305ee0f54.webp",
      title: "Лазерная эпиляция",
      description: "Скидки — до 40%",
      fullDescription:
        "Лазерная эпиляция в медицинском центре «Альтамед Голицыно»: скидки до 40% на выбранные зоны. Подробности и прайс уточняйте при записи у администратора.",
      details: [
        "Скидки до 40% на выбранные зоны",
        "Лазерная эпиляция на современном оборудовании",
        "Стоимость и зоны — по согласованию при записи"
      ]
    },
    {
      id: 11,
      category: "infusions",
      image: "/images/doctors/doctor banner/873d9451-97ea-48fa-97da-9e78bfabf67e.webp",
      title: "Курс из 10 капельниц",
      description: "Скидка 20%",
      fullDescription:
        "Курс из 10 капельниц в медицинском центре «Альтамед Голицыно» со скидкой 20%. Обязательно направление от врача и лекарственные препараты для процедуры: они оплачиваются отдельно или входят в стоимость курса — как именно в вашем случае, уточняйте при записи.",
      details: [
        "Скидка 20% на курс из 10 капельниц",
        "Обязательно: направление от врача",
        "Лекарственные препараты для капельниц: оплата отдельно или в составе курса — условие уточняется при записи"
      ]
    },
    updatedPromotions[2],
    updatedPromotions[3],
    updatedPromotions[7]
  ];

  // Находим текущую акцию по slug
  const promoId = slug ? parseInt(slug.replace('promo-', '')) : null;
  const promo = promotions.find(p => p.id === promoId);

  if (!promo) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Акция не найдена</h1>
          <Link href="/promo" className="text-emerald-600 hover:text-emerald-700">
            Вернуться к списку акций
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full bg-white">
      {/* Breadcrumbs */}
      <section className="py-4">
        <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link href="/" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-emerald-600">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
                  </svg>
                  Главная
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                  </svg>
                  <Link href="/promo" className="ml-1 text-sm font-medium text-gray-700 hover:text-emerald-600 md:ml-2">Акции</Link>
                </div>
              </li>
              <li aria-current="page">
                <div className="flex items-center">
                  <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd"></path>
                  </svg>
                  <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Акция</span>
                </div>
              </li>
            </ol>
          </nav>
        </div>
      </section>

      {/* Banner */}
      <section className="relative bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative mx-auto px-4 py-16 md:py-24" style={{ maxWidth: '83rem' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 [overflow-wrap:anywhere]">
                {promo.title}
              </h1>
              <p className="text-lg md:text-xl mb-8 text-emerald-100">
                {promo.description}
              </p>
              {updatedPromotions[promo.id] && <p className="mb-6 text-sm text-white">{promotionExpiry}</p>}
            </div>
            <div className="relative">
              <img 
                src={promo.image} 
                alt={promo.title} 
                className="w-full h-auto rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main section */}

      {/* Описание акции */}
      <section className="py-12">
        <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Об акции</h2>
          <div className="mb-8">
            <p className="text-gray-600 mb-4 text-lg">
              {promo.fullDescription}
            </p>
          </div>
        </div>
      </section>

      {/* Условия скидок — только для акции «Праздничные скидки для женщин» */}
      {promo.id === 8 && (
        <section className="py-12 bg-gradient-to-br from-rose-50 to-pink-50">
          <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
            <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Условия скидок</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border-2 border-rose-200">
                <div className="flex items-center mb-4">
                  <div className="w-14 h-14 bg-rose-500 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-bold text-xl">15%</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Общие скидки</h3>
                  </div>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-center text-gray-700">
                    <svg className="w-5 h-5 text-rose-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    На все консультации врачей
                  </li>
                  <li className="flex items-center text-gray-700">
                    <svg className="w-5 h-5 text-rose-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    На все лабораторные анализы
                  </li>
                </ul>
              </div>
              <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border-2 border-pink-300">
                <div className="flex items-center mb-4">
                  <div className="w-14 h-14 bg-pink-500 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-bold text-xl">25%</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Комплекс процедур</h3>
                    <p className="text-sm text-gray-600 mt-1">При единовременном прохождении:</p>
                  </div>
                </div>
                <ul className="space-y-3">
                  {["Приём врача-гинеколога", "УЗИ органов малого таза", "Забор биоматериала", "Мазок на флору", "Кольпоскопия"].map((item) => (
                    <li key={item} className="flex items-center text-gray-700">
                      <svg className="w-5 h-5 text-pink-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {promo.id === 7 && (
        <section className="bg-emerald-50 py-8">
          <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Услуги со скидкой</h2>
            <dl className="grid divide-y divide-emerald-200 border-y border-emerald-200 md:grid-cols-2 md:divide-x md:divide-y-0">
              {seniorDiscounts.map(row => <div key={row.label} className="flex items-center justify-between gap-6 px-4 py-6">
                <dt className="text-lg font-medium text-gray-800">{row.label}</dt>
                <dd className="text-3xl font-semibold text-emerald-800">{row.value}%</dd>
              </div>)}
            </dl>
            <p className="mt-4 text-sm text-gray-600">{seniorEligibilityNote}</p>
          </div>
        </section>
      )}

      {/* Детали акции */}
      <section className="py-12 bg-gray-50">
        <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Условия акции</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {promo.details.map((detail, idx) => (
              <div key={idx} className="bg-white p-6 rounded-[20px] shadow-md hover:shadow-lg transition-shadow border border-gray-100">
                <div className="flex items-start">
                  <svg className="w-6 h-6 text-emerald-600 mr-3 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-gray-700">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Как получить скидку */}
      <section className="py-12">
        <div className="mx-auto px-4" style={{ maxWidth: '83rem' }}>
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Как получить скидку?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-emerald-600">1</span>
              </div>
              <p className="text-gray-700 font-medium">Запишитесь на прием</p>
              <p className="text-gray-600 text-sm mt-2">Выберите удобное для вас время</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-emerald-600">2</span>
              </div>
              <p className="text-gray-700 font-medium">Подтвердите участие в акции</p>
              <p className="text-gray-600 text-sm mt-2">Сообщите о скидке при записи</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-emerald-600">3</span>
              </div>
              <p className="text-gray-700 font-medium">Получите скидку</p>
              <p className="text-gray-600 text-sm mt-2">Экономия уже включена в стоимость</p>
            </div>
          </div>
        </div>
      </section>

      {/* Appointment Form */}
      <AppointmentForm />
    </div>
  );
}

