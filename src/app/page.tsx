"use client"

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useRef, useMemo } from "react";
import AppointmentForm from "@/components/AppointmentForm";
import { doctors as defaultDoctors } from "@/data/static-data";
import winter from '@/components/winter/WinterTheme.module.css';
import winterCards from '@/components/winter/HomePromotionCards.module.css';
import ClinicLocationMap from '@/components/ClinicLocationMap';
import HomePromotionsSlider from '@/components/HomePromotionsSlider';
import HomeDoctorReviews from '@/components/HomeDoctorReviews';
import Snowfall from '@/components/Snowfall';
import HolidayClosureNotice from '@/components/HolidayClosureNotice';
import { analysisDiscounts, biomaterialFeeNote, promotionExpiry, updatedPromotions } from '@/data/updated-promotions';

interface Schedule {
  start: string;
  end: string;
}

interface DoctorSchedule {
  Monday?: Schedule;
  Tuesday?: Schedule;
  Wednesday?: Schedule;
  Thursday?: Schedule;
  Friday?: Schedule;
  Saturday?: Schedule;
  Sunday?: Schedule;
}

interface DoctorScheduleRowProps {
  name: string;
  specialty: string;
  schedule: DoctorSchedule;
}

function DoctorCardMobile({ name, specialty, schedule }: DoctorScheduleRowProps) {
  const days = [
    { key: 'Monday', label: 'Пн', data: schedule.Monday },
    { key: 'Tuesday', label: 'Вт', data: schedule.Tuesday },
    { key: 'Wednesday', label: 'Ср', data: schedule.Wednesday },
    { key: 'Thursday', label: 'Чт', data: schedule.Thursday },
    { key: 'Friday', label: 'Пт', data: schedule.Friday },
    { key: 'Saturday', label: 'Сб', data: schedule.Saturday },
    { key: 'Sunday', label: 'Вс', data: schedule.Sunday }
  ];

  const hasSchedule = days.some(day => day.data);

  return (
    <div className="bg-white rounded-xl shadow-md p-4 border border-gray-100">
      <div className="mb-3">
        <h3 className="font-bold text-gray-900 text-sm">{name}</h3>
        <p className="text-gray-600 text-xs mt-1">{specialty}</p>
      </div>
      {hasSchedule && (
        <div className="grid grid-cols-2 gap-2">
          {days.map((day) => (
            day.data && (
              <div key={day.key} className="bg-amber-50 rounded-md px-3 py-2">
                <span className="font-semibold text-emerald-700 text-xs">{day.label}</span>
                <span className="block text-emerald-700 font-medium text-xs mt-0.5">
                  {day.data.start}–{day.data.end}
                </span>
              </div>
            )
          ))}
        </div>
      )}
      {!hasSchedule && (
        <p className="text-gray-400 text-xs">В данный момент расписание не доступно</p>
      )}
    </div>
  );
}

function DoctorScheduleRow({ name, specialty, schedule }: DoctorScheduleRowProps) {
  const TimeCell = ({ daySchedule }: { daySchedule?: Schedule }) => {
    if (!daySchedule) {
      return <td className="px-3 py-3 text-center text-gray-300 text-sm">-</td>;
    }
    return (
      <td className="px-3 py-3 text-center bg-amber-50 text-emerald-700 font-medium text-sm rounded-md">
        {daySchedule.start}–{daySchedule.end}
      </td>
    );
  };

  return (
    <tr className="border-b border-gray-100 hover:bg-emerald-50/30 transition-colors">
      <td className="px-4 py-3 text-left font-medium text-gray-900 text-sm">{name}</td>
      <td className="px-4 py-3 text-left text-gray-600 text-sm">{specialty}</td>
      <TimeCell daySchedule={schedule.Monday} />
      <TimeCell daySchedule={schedule.Tuesday} />
      <TimeCell daySchedule={schedule.Wednesday} />
      <TimeCell daySchedule={schedule.Thursday} />
      <TimeCell daySchedule={schedule.Friday} />
      <TimeCell daySchedule={schedule.Saturday} />
      <TimeCell daySchedule={schedule.Sunday} />
    </tr>
  );
}

export default function Home() {
  // State for tracking current promotion slide (mobile)
  const [currentPromoSlide, setCurrentPromoSlide] = useState(0);
  // State for selected branch
  const [selectedBranch, setSelectedBranch] = useState('branch1');

  // Ref for doctors slider
  const doctorsSliderRef = useRef<HTMLDivElement>(null);


  // Functions for promotion slider
  const nextPromoSlide = () => {
    setCurrentPromoSlide((prev) => (prev === 2 ? 0 : prev + 1)); // 3 slides total
  };

  const prevPromoSlide = () => {
    setCurrentPromoSlide((prev) => (prev === 0 ? 2 : prev - 1));
  };

  const goToPromoSlide = (index: number) => {
    setCurrentPromoSlide(index);
  };
  // gallery slider state and data
  const [galleryIndex, setGalleryIndex] = useState(0);
  const galleryTouchStartX = useRef<number | null>(null);
  const galleryImages = useMemo(() => {
    // All images in fotogelery. First image must be home; others shuffled.
    const home = "/images/fotogelery/Altamed-C home.webp";
    const others = [
      "/images/fotogelery/kt-Altamed-C.webp",
      "/images/fotogelery/Altamed-С Odintsovo.webp",
      "/images/fotogelery/Altamed-С Odintsovo1.webp",
      "/images/fotogelery/Altamed-С Odintsovo2.webp",
      "/images/fotogelery/Altamed-С Odintsovo3.webp",
      "/images/fotogelery/Altamed-С Odintsovo4.webp",
      "/images/fotogelery/Altamed-С Odintsovo5.webp",
      "/images/fotogelery/Altamed-С Odintsovo6.webp",
      "/images/fotogelery/Altamed-С Odintsovo7.webp",
      "/images/fotogelery/Altamed-С Odintsovo8.webp",
      "/images/fotogelery/Altamed-С Odintsovo9.webp",
      "/images/fotogelery/Altamed-С Odintsovo10.webp",
      "/images/fotogelery/Altamed-С Odintsovo11.webp",
      "/images/fotogelery/Altamed-С Odintsovo12.webp",
      "/images/fotogelery/Altamed-С Odintsovo13.webp",
      "/images/fotogelery/Altamed-С Odintsovo14.webp",
      "/images/fotogelery/Altamed-С Odintsovo15.webp",
      "/images/fotogelery/Altamed-С Odintsovo16.webp",
      "/images/fotogelery/Altamed-С Odintsovo17.webp",
      "/images/fotogelery/Altamed-С Odintsovo18.webp",
      "/images/fotogelery/Altamed-С Odintsovo19.webp",
      "/images/fotogelery/Altamed-С Odintsovo20.webp",
      "/images/fotogelery/Altamed-С Odintsovo21.webp",
      "/images/fotogelery/Altamed-С Odintsovo22.webp",
      "/images/fotogelery/Altamed-С Odintsovo23.webp",
      "/images/fotogelery/Altamed-С Odintsovo24.webp",
      "/images/fotogelery/Altamed-С Odintsovo25.webp",
      "/images/fotogelery/Altamed-С Odintsovo26.webp",
    ];
    // Shuffle others with Fisher–Yates
    for (let i = others.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = others[i];
      others[i] = others[j];
      others[j] = temp;
    }
    return [home, ...others];
  }, []);

  // autoplay gallery
  useEffect(() => {
    if (galleryImages.length <= 1) return;
    const id = setInterval(() => {
      setGalleryIndex((prev) => (prev + 1) % galleryImages.length);
    }, 4000);
    return () => clearInterval(id);
  }, [galleryImages.length]);

  const handleGalleryTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    galleryTouchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleGalleryTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (galleryTouchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? galleryTouchStartX.current;
    const deltaX = endX - galleryTouchStartX.current;
    const threshold = 40; // px
    if (Math.abs(deltaX) > threshold) {
      setGalleryIndex((prev) => {
        if (deltaX > 0) {
          return prev === 0 ? galleryImages.length - 1 : prev - 1;
        }
        return (prev + 1) % galleryImages.length;
      });
    }
    galleryTouchStartX.current = null;
  };

  // Load doctors from localStorage or use default
  const [doctors, setDoctors] = useState(defaultDoctors);

  useEffect(() => {
    // Загрузка данных из localStorage
    const saved = localStorage.getItem('admin_doctors_data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setDoctors(parsed);
      } catch (e) {
        // Если ошибка парсинга, используем дефолтные данные
      }
    }
  }, []);

  // Shuffled doctors array for slider - only shuffle on client after hydration
  const [shuffledDoctors, setShuffledDoctors] = useState(doctors);

  useEffect(() => {
    // Shuffle only on client side after hydration
    const doctorsCopy = [...doctors];
    // Shuffle using Fisher–Yates algorithm
    for (let i = doctorsCopy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = doctorsCopy[i];
      doctorsCopy[i] = doctorsCopy[j];
      doctorsCopy[j] = temp;
    }
    setShuffledDoctors(doctorsCopy);
  }, [doctors]);

  // Интересы для нижней секции
  const interests = [
    { title: "Специалисты", icon: "👨‍⚕️", link: "/doctors" },
    { title: "Анализы", icon: "🧪", link: "/analyses" },
    { title: "Заболевания", icon: "🩺", link: "/diseases" },
    { title: "Симптомы", icon: "🤒", link: "/symptoms" },
  ];


  // Function to scroll doctors slider left
  const scrollDoctorsLeft = () => {
    if (doctorsSliderRef.current) {
      doctorsSliderRef.current.scrollBy({
        left: -300,
        behavior: 'smooth'
      });
    }
  };

  // Function to scroll doctors slider right
  const scrollDoctorsRight = () => {
    if (doctorsSliderRef.current) {
      doctorsSliderRef.current.scrollBy({
        left: 300,
        behavior: 'smooth'
      });
    }
  };

  // CSS for hiding scrollbars
  useEffect(() => {
    // Add CSS to head to hide scrollbars globally on the slider
    const style = document.createElement('style');
    style.textContent = `
      .scrollbar-hide::-webkit-scrollbar {
        display: none;
      }
      .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);


  return (
    <div className={`${winter.page} flex flex-col min-h-full bg-white mx-auto`}>
      {/* Основной раздел с заголовком */}
      <section className={`${winter.hero} py-3`}>
        <Snowfall />
        <div className="home-hero-content mx-auto px-4" style={{ maxWidth: '83rem' }}>
          <div className="mb-6 ml-0 pr-12 md:ml-4 lg:ml-8">
            <h1 className="text-2xl md:text-3xl font-bold text-black leading-tight px-4 md:px-0">
              Медицинский центр <span className="italic">Альтамед-Голицыно</span>
            </h1>
          </div>

          <div className="home-intro mx-auto grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,548px)_minmax(0,1fr)] xl:gap-8">
            {/* Левая колонка с семейной картинкой и блоком для взрослых и детей - теперь слайдер */}
            <div className="home-slider mx-auto w-full min-w-0 max-w-[548px] xl:mx-0">
              <HomePromotionsSlider />
            </div>

            {/* Правая колонка с услугами */}
            {/* Мобильная версия - цветные блоки 2x6 */}
            <div className={`${winter.serviceTiles} home-service-links md:hidden grid grid-cols-2 gap-3 w-full mx-auto`}>
              <Link href="/services/gastroenterolog-golitsino" className="bg-[#FFE8E1] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Гастроэнтерология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/ginekolog-golitsino" className="bg-[#E8F5E8] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Гинекология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/dentistry/implantation" className="bg-[#E8F0F8] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Имплантация</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/dermatolog-golitsino" className="bg-[#FFF8E1] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Дерматология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/cardiology" className="bg-[#E8F4FD] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Кардиология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/dentistry" className="bg-[#FFE8F0] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Стоматология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/mammology" className="bg-[#FFE8E1] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Маммология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/nevrolog-golitsino" className="bg-[#F0E8FF] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Неврология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/otorinolaringolog-golitsino" className="bg-[#F2F6D6] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Отоларингология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/oftalmolog-golitsino" className="bg-[#E2F5F0] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Офтальмология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/pediatr-golitsino" className="bg-[#EEE0EE] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Педиатрия</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>

              <Link href="/services/proctology" className="bg-[#DFDBF0] p-3 rounded-[20px] flex items-center justify-between h-[80px] relative overflow-hidden">
                <span className="font-medium text-sm text-gray-800">Проктология</span>
                <svg className="w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Кнопка "Все услуги" для мобильной версии */}
            <div className="md:hidden mt-4 flex justify-center w-full max-w-sm mx-auto">
              <Link
                href="/services"
                className="home-all-services min-h-11 text-white rounded-full py-3 flex items-center justify-center font-medium text-sm transition-colors w-full"
                style={{ paddingLeft: 'calc(2rem + 2px)', paddingRight: 'calc(2rem + 2px)', backgroundColor: '#5E0D0C' }}
              >
                Все услуги
                <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>

            {/* Десктопная версия - оригинальные серые блоки */}
            <div className={`${winter.serviceTiles} home-service-links hidden min-w-0 md:flex flex-col space-y-4 md:space-y-6`}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <Link href="/services/gastroenterolog-golitsino" className="bg-[#FFDCC7] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Гастроэнтерология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/ginekolog-golitsino" className="bg-[#F6F8F7] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Гинекология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/dentistry/implantation" className="bg-[#E8F0F8] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Имплантация</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <Link href="/services/dermatolog-golitsino" className="bg-[#F2F6D6] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Дерматология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/cardiology" className="bg-[#E2F5F0] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Кардиология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/dentistry" className="bg-[#FDE3E2] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Стоматология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <Link href="/services/mammology" className="bg-[#EBD8C9] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Маммология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/nevrolog-golitsino" className="bg-[#EEE0EE] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Неврология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/otorinolaringolog-golitsino" className="bg-[#DBF0E9] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Отоларингология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <Link href="/services/oftalmolog-golitsino" className="bg-[#DBF0E1] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Офтальмология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/pediatr-golitsino" className="bg-[#DBE5F0] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Педиатрия</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link href="/services/proctology" className="bg-[#DFDBF0] p-4 rounded-[20px] flex items-center justify-between w-full min-w-0 h-[89px] relative overflow-hidden">
                  <span className="font-medium text-sm md:text-base">Проктология</span>
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              {/* Кнопка "Все услуги" для десктопа */}
              <div className="flex justify-center">
                <Link
                  href="/services"
                  className="home-all-services min-h-11 text-white rounded-full px-8 py-3 flex items-center justify-center font-medium text-sm transition-colors"
                  style={{ backgroundColor: '#5E0D0C' }}
                >
                  Все услуги
                  <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

            </div>
          </div>
        </div>
      </section>

      <HolidayClosureNotice />

      {/* Что Вас интересует с картой */}
      <section className="pt-0 pb-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex flex-col">
          <h2 className="text-2xl md:text-3xl font-bold text-black mb-6 text-center md:text-left">
            Что Вас интересует?
          </h2>

          <div className="flex flex-col lg:flex-row w-full justify-center gap-6">


            {/* Мобильная версия - блоки интересов */}
            <div className="lg:hidden flex flex-col gap-6 w-full px-4">
              {/* Блок Специалисты с изображением врача */}
              <Link href="/doctors" className="bg-gray-50 rounded-[20px] p-4 h-[125px] flex relative overflow-hidden w-full">
                <div className="flex flex-col justify-start flex-1 pr-4">
                  <span className="text-2xl font-bold mb-3">Специалисты</span>
                  <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
                <div className="absolute transform -translate-y-1/2" style={{ top: '58%', right: '2px' }}>
                  <div className="w-[100px] h-[100px] overflow-hidden rounded-lg">
                    <Image
                      src="/images/doctors/doctor.png"
                      alt="Доктор"
                      width={100}
                      height={100}
                      style={{ objectFit: "cover", width: "100%", height: "100%" }}
                      priority
                    />
                  </div>
                </div>
              </Link>

              {/* Блоки Диагностика и Анализы в ряд */}
              <div className="grid grid-cols-2 gap-4">
                <Link href="/diagnostics" className="bg-gray-50 rounded-[20px] p-3 h-[125px] flex flex-col justify-between w-full">
                  <span className="text-lg font-semibold">Диагностика</span>
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center self-end">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>

                <Link href="/services/lab-tests" className="bg-gray-50 rounded-[20px] p-3 h-[125px] flex flex-col justify-between w-full">
                  <span className="text-lg font-semibold">Анализы</span>
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center self-end">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              </div>

              {/* Блоки Реабилитация и Акции в ряд */}
              <div className="grid grid-cols-2 gap-4">
                <Link href="/rehabilitation" className="bg-gray-50 rounded-[20px] p-3 h-[125px] flex flex-col justify-between w-full">
                  <span className="text-lg font-semibold">Реабилитация</span>
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center self-end">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>

                <Link href="/promo" className="bg-gray-50 rounded-[20px] p-3 h-[125px] flex flex-col justify-between w-full">
                  <span className="text-lg font-semibold">Акции</span>
                  <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center self-end">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              </div>

              {/* Мобильная карта */}
              <div className="w-full">
                <div className="w-full h-[250px] rounded-[20px] overflow-hidden mb-4" id="yandex-map-mobile">
                  <ClinicLocationMap />
                </div>
              </div>
            </div>

            {/* Десктопная версия - оригинальные блоки */}
            <div className="home-map-layout hidden lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] w-full gap-6">
            {/* Левая колонка с блоками */}
              <div className="home-interest-links flex min-w-0 flex-col gap-4 w-full">
              {/* Блок Специалисты */}
              <Link href="/doctors" className="bg-gray-50 rounded-[20px] p-4 w-full min-h-[140px] flex items-center relative overflow-hidden">
                <div className="flex flex-col max-w-[60%] z-10">
                    <div className="text-lg md:text-xl font-semibold mb-2">Специалисты</div>
                    <p className="text-gray-600 text-sm md:text-base">
                    Найдите подходящего врача в нашей клинике
                    <span className="inline-flex items-center justify-center w-6 h-6 bg-emerald-500 rounded-full ml-2">
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </span>
                  </p>
                </div>
                <div className="absolute right-4 top-0 h-[140px] overflow-hidden">
                  <Image
                    src="/images/doctors/doctor.png"
                    alt="Доктор"
                    width={150}
                    height={140}
                    style={{ objectFit: "cover", height: "100%" }}
                    priority
                  />
                </div>
              </Link>

              {/* Два блока в ряд: Диагностика и Анализы */}
                <div className="flex flex-col md:flex-row gap-4">
                  <Link href="/diagnostics" className="bg-gray-50 rounded-[20px] p-4 min-w-0 flex-1 min-h-[140px] pb-12 [overflow-wrap:anywhere] relative">
                    <div className="text-lg md:text-xl font-semibold mb-2">Диагностика</div>
                    <p className="text-gray-600 text-sm md:text-base">Современное оборудование</p>
                  <div className="absolute right-4 bottom-4">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>

                  <Link href="/services/lab-tests" className="bg-gray-50 rounded-[20px] p-4 min-w-0 flex-1 min-h-[140px] pb-12 [overflow-wrap:anywhere] relative">
                    <div className="text-lg md:text-xl font-semibold mb-2">Анализы</div>
                    <p className="text-gray-600 text-sm md:text-base">Быстро и точно</p>
                  <div className="absolute right-4 bottom-4">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </div>

              {/* Два блока в ряд: Реабилитация и Акции */}
                <div className="flex flex-col md:flex-row gap-4">
                  <Link href="/rehabilitation" className="bg-gray-50 rounded-[20px] p-4 min-w-0 flex-1 min-h-[140px] pb-12 [overflow-wrap:anywhere] relative">
                    <div className="text-lg md:text-xl font-semibold mb-2">Реабилитация</div>
                    <p className="text-gray-600 text-sm md:text-base">Восстановление здоровья</p>
                  <div className="absolute right-4 bottom-4">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>

                  <Link href="/promo" className="bg-gray-50 rounded-[20px] p-4 min-w-0 flex-1 min-h-[140px] pb-12 [overflow-wrap:anywhere] relative">
                    <div className="text-lg md:text-xl font-semibold mb-2">Акции</div>
                    <p className="text-gray-600 text-sm md:text-base">Специальные предложения</p>
                  <div className="absolute right-4 bottom-4">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </Link>
              </div>

            {/* Статистика удалена по запросу */}
            </div>

            {/* Правая колонка */}
              <div className="flex min-w-0 flex-col w-full">
              {/* Desktop map shares the two-column grid with the service links. */}
                <div className="hidden md:block w-full h-[404px] rounded-[20px] overflow-hidden mb-8" id="yandex-map-desktop">
                  <ClinicLocationMap />
                </div>

            </div>
            </div>
          </div>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl mt-6">
            <HomeDoctorReviews />
          </div>
        </div>
      </section>

      {/* Акции и специальные предложения */}
      <section className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <h2 className="text-2xl md:text-3xl font-bold text-black mb-6 text-center md:text-left px-4 md:px-0 max-w-full overflow-hidden text-ellipsis">
            Акции и специальные предложения
          </h2>
          <p className="mb-6 px-4 text-sm text-gray-600 md:px-0">{promotionExpiry}</p>

          {/* Контейнер для акций */}
          {/* Мобильная версия - 3 блока без слайдера */}
          <div className="md:hidden px-4">
            <div className="flex flex-col gap-4">
              {/* Блок "Скидки на анализы!" */}
              <Link href="/promo/promo-12" className={`${winter.promoCard} ${winterCards.card} ${winterCards.lab} bg-[#DAF2FF] rounded-[20px] p-5 h-auto min-h-[160px] flex flex-col justify-between`}>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">Скидки на анализы!</h3>
                    {analysisDiscounts.map(row => <p key={row.label} className="mb-1 text-base text-gray-700">{row.shortLabel} — {row.value.slice(1)}%</p>)}
                    <p className="mt-2 text-xs text-gray-600">{biomaterialFeeNote}</p>
                  </div>
                </div>
                <div className="flex items-center justify-end mt-4">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>

              {/* Блок "Скидки пенсионерам" */}
              <Link href="/promo/promo-7" className={`${winter.promoCard} ${winterCards.card} ${winterCards.seniors} bg-[#FADFFF] rounded-[20px] p-5 h-auto min-h-[140px] flex flex-col justify-between`}>
                <div>
                  <h3 className="text-xl font-bold mb-2">Скидки пенсионерам</h3>
                  <p className="text-base text-gray-700">{updatedPromotions[7].description}</p>
                </div>
                <div className="flex items-center justify-end mt-4">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>

              {/* Блок "Имплантация зубов" */}
              <Link href="/promo/promo-3" className={`${winter.promoCard} ${winterCards.card} ${winterCards.ct} bg-[#FFF6C1] rounded-[20px] p-5 h-auto min-h-[140px] flex flex-col justify-between`}>
                <div>
                  <h3 className="text-xl font-bold mb-2">Имплантация зубов</h3>
                  <p className="text-base text-gray-700">{updatedPromotions[3].description}</p>
                </div>
                <div className="flex items-center justify-end mt-4">
                  <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            </div>

            {/* Кнопка "Все акции и спецпредложения" для мобильной версии */}
            <Link href="/promo" className="w-full bg-white border border-gray-200 text-black rounded-[20px] h-[46px] shadow-sm flex items-center justify-center font-medium text-sm mt-4 hover:bg-gray-50 transition-colors">
              Все акции и спецпредложения &gt;
            </Link>
          </div>

          {/* Десктопная версия - оригинальные блоки */}
          <div className="hidden md:flex flex-col lg:flex-row gap-6 justify-center max-w-[1300px] mx-auto px-4 lg:px-0">
            {/* Левый большой блок */}
            <Link href="/promo/promo-12" className={`${winter.promoCard} ${winterCards.card} ${winterCards.lab} bg-[#DAF2FF] rounded-[20px] w-full lg:w-[593px] h-[300px] md:h-[374px] flex flex-shrink-0 relative overflow-hidden cursor-pointer`}>
              <div className="p-6 md:p-8 flex flex-col justify-between z-10 w-full lg:w-[60%]">
                <div>
                  <h3 className="text-2xl md:text-3xl font-bold mb-4">Скидки на анализы!</h3>
                  <div className="text-black text-sm md:text-base">
                    {analysisDiscounts.map(row => <p key={row.label}>{row.shortLabel} — {row.value.slice(1)}%</p>)}
                    <p className="mt-2 text-xs">{biomaterialFeeNote}</p>
                  </div>
                </div>

                <div className="bg-white text-black rounded-full px-8 py-2 w-fit hover:bg-gray-50 transition-colors">
                  Подробнее
                </div>
              </div>

              <div className="hidden lg:block absolute bottom-0 right-0 h-full w-[40%]">
                <Image
                  src="/images/seasonal/promo-lab-winter.webp"
                  alt="Лабораторные исследования"
                  width={450}
                  height={650}
                  className="object-contain absolute bottom-0 right-4"
                />
              </div>
            </Link>

            {/* Правая колонка с 4 блоками */}
            <div className="flex flex-col gap-4 md:gap-6 flex-1">
              {/* Верхний ряд */}
              <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Блок 2 */}
                <Link href="/promo/promo-7" className={`${winter.promoCard} ${winterCards.card} ${winterCards.seniors} bg-[#FADFFF] rounded-[20px] w-full md:w-full min-h-[175px] p-4 md:p-6 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer`}>
                  <div className="text-center mb-4 z-10">
                    <h3 className="text-lg md:text-2xl font-bold mb-2 text-gray-900">Скидки пенсионерам</h3>
                    <p className="text-sm text-gray-700 md:text-base">{updatedPromotions[7].description}</p>
                  </div>

                  <div className="bg-white text-gray-900 rounded-full px-6 md:px-8 py-2 md:py-3 text-sm md:text-base font-semibold shadow-md hover:shadow-lg hover:bg-gray-50 transition-all duration-200 z-10">
                    Подробнее
                  </div>

                  <div className="hidden md:block absolute right-0 top-1/2 transform -translate-y-1/2">
                    <Image
                      src="/images/seasonal/promo-seniors-winter.webp"
                      alt="Скидки пенсионерам"
                      width={250}
                      height={120}
                      className="object-contain"
                    />
                  </div>
                </Link>
              </div>

              {/* Нижний ряд */}
              <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Блок 4 — Имплантация зубов */}
                <Link href="/promo/promo-3" className={`${winter.promoCard} ${winterCards.card} ${winterCards.ct} bg-[#FFF6C1] rounded-[20px] w-full md:w-full min-h-[175px] p-4 md:p-6 flex flex-col items-center justify-center relative overflow-hidden cursor-pointer`}>
                  <div className="text-center mb-4 z-10">
                    <h3 className="text-lg md:text-2xl font-bold mb-2 text-gray-900">
                      Имплантация зубов
                    </h3>
                    <p className="text-gray-700 text-sm md:text-base">{updatedPromotions[3].description}</p>
                  </div>

                  <div className="bg-white text-gray-900 rounded-full px-6 md:px-8 py-2 md:py-3 text-sm md:text-base font-semibold shadow-md hover:shadow-lg hover:bg-gray-50 transition-all duration-200 z-10">
                    Подробнее
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Кнопка "Все акции и спецпредложения" */}
          <div className="hidden md:flex mt-6 justify-center md:justify-start px-4 md:px-0">
            <Link href="/promo" className="bg-white border border-gray-200 text-black rounded-[40px] w-full md:w-[316.63px] h-[46px] shadow-sm flex items-center justify-center font-medium text-sm md:text-base hover:bg-gray-50 transition-colors">
              Все акции и спецпредложения&gt;
            </Link>
          </div>
        </div>
      </section>

      {/* Специалисты слайдер */}
      <section className="py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <h2 className="text-2xl md:text-3xl font-bold text-black mb-6 text-center md:text-left">
            Наши специалисты
          </h2>

          {/* Контейнер с врачами - единый слайдер для всех устройств */}
          <div className="relative mx-auto">
            {/* Горизонтальный слайдер для всех устройств */}
            <div className="relative overflow-hidden">
              <div
                className="flex gap-4 md:gap-6 pb-6 md:pb-10 w-full overflow-x-auto scrollbar-hide"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                ref={doctorsSliderRef}
                suppressHydrationWarning
              >
                {shuffledDoctors.map((doctor) => (
                  <div
                    key={doctor.id}
                    className="w-[280px] md:w-[290px] h-[400px] md:h-[452px] bg-white rounded-[20px] border border-gray-100 shadow-sm overflow-hidden flex-shrink-0"
                  >
                  <div className="h-[180px] md:h-[220px] bg-gray-50">
                    {doctor.photo ? (
                      <Image
                        src={doctor.photo}
                        alt={doctor.name}
                        width={290}
                        height={220}
                        className="w-full h-full object-cover"
                        suppressHydrationWarning
                      />
                    ) : null}
                  </div>
                  <div className="p-4 md:p-6 flex flex-col justify-between h-[220px] md:h-[232px]">
                    <div>
                        <h3 className="font-bold text-lg text-black mb-2">{doctor.name}</h3>
                        <p className="text-sm text-gray-700 leading-relaxed">{doctor.specialization}</p>
                    </div>
                      <Link
                        href={`/doctors/${doctor.slug}`}
                        className="w-full h-12 bg-emerald-500 text-white rounded-full text-sm font-medium hover:bg-emerald-600 transition-colors flex items-center justify-center"
                      >
                      Записаться онлайн
                      </Link>
                  </div>
                </div>
                ))}
              </div>
            </div>

            {/* Навигационные кнопки для слайдера */}
            <button
              onClick={scrollDoctorsLeft}
              className="hidden md:block absolute left-0 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full p-3 z-10 hover:bg-gray-50"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={scrollDoctorsRight}
              className="hidden md:block absolute right-0 top-1/2 transform -translate-y-1/2 bg-white shadow-lg rounded-full p-3 z-10 hover:bg-gray-50"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Индикаторы слайдера для мобильных */}
            <div className="md:hidden flex justify-center mt-4 space-x-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
            </div>
          </div>

          {/* Кнопка "Все врачи" */}
          <div className="mt-6 flex justify-center">
            <Link href="/doctors" className="bg-gray-100 text-black py-2 px-6 rounded-full flex items-center text-sm md:text-base hover:bg-gray-200 transition-colors">
              Все врачи
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Форма записи на прием */}
      <AppointmentForm />

    </div>
  );
}
