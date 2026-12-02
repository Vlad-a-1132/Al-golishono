import { doctors } from './static-data';

export const clinicReviewsUrl = 'https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/';
export const reviewsCheckedAt = '2026-12-02';

export interface HomeDoctorReview {
  slug: string;
  doctor: string;
  specialty: string;
  photo: string;
  position?: string;
  patient: string;
  initials: string;
  date: string;
  quote: string;
  source: string;
  sourceName: string;
  rating: number | null;
  context: string;
}

// Verbatim excerpts checked against their linked sources. Null means no verified review rating.
const reviewedDoctors: Omit<HomeDoctorReview, 'doctor' | 'photo'>[] = [
  {
    "slug": "smirnova-marina-ivanovna",
    "specialty": "Отоларинголог",
    "patient": "Маргарита Д.",
    "initials": "МД",
    "date": "4 июня 2025",
    "quote": "«Волшебная! Не формалист, очень обстоятельно и комплексно подходит к лечению, смотрит на человека целиком. Спасибо большое!»",
    "source": "https://yandex.ru/medicine/doctor/smirnova_marina_n9yzauJCYGGlr",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Отзыв о приёме в Альтамед-Голицыно."
  },
  {
    "slug": "dzarahov-khamzat-bashirovich",
    "specialty": "Стоматолог-терапевт, стоматолог-хирург",
    "patient": "Елена Воркутова",
    "initials": "ЕВ",
    "date": "22 августа",
    "quote": "«…до лечения всё показал и объяснил.»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о приёме в Альтамед-Голицыно."
  },
  {
    "slug": "abramov-yuno-eriilevich",
    "specialty": "Стоматолог-хирург, имплантолог",
    "position": "65% 24%",
    "patient": "Пользователь НаПоправку",
    "initials": "П",
    "date": "22 декабря 2024",
    "quote": "«Очень хороший врач, удалил сложный зуб за 20 минут. На следующий день ничего не опухло и не болело. …»",
    "source": "https://napopravku.ru/moskva/doctor-profile/abramov-yuno-eriilevich/",
    "sourceName": "НаПоправку",
    "rating": null,
    "context": "Отзыв о враче. Место приёма в отзыве не указано."
  },
  {
    "slug": "kroshkin-aleksandr-dmitrievich",
    "specialty": "Стоматолог-ортопед",
    "position": "76% 34%",
    "patient": "Нина Кондратьева-Фирсова",
    "initials": "НК",
    "date": "30 октября",
    "quote": "«Доктор Александр Дмитриевич Крошкин сделал всё великолепно, протез, как родной!»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о приёме в Альтамед-Голицыно."
  },
  {
    "slug": "shkola-natalya-aleksandrovna",
    "specialty": "Эндокринолог",
    "position": "50% 20%",
    "patient": "Пациент ПроДокторов",
    "initials": "П",
    "date": "8 июля 2026",
    "quote": "«Врач - отличный специалист, прекрасный и внимательный человек! Врач внимательно осмотрела, всё подробно объяснила. Приём длился около часа. …»",
    "source": "https://prodoctorov.ru/odincovo/vrach/841799-shkola/otzivi/",
    "sourceName": "ПроДокторов",
    "rating": 5,
    "context": "Отзыв о приёме в Альтамед-Голицыно."
  },
  {
    "slug": "ivanchenko-svetlana-viktorovna",
    "specialty": "Эндокринолог",
    "patient": "Пациент ПроДокторов",
    "initials": "П",
    "date": "11 августа 2025",
    "quote": "«…Специалист абсолютно никуда не торопилась и не отвлекалась. Светлана Викторовна доносила информацию очень простыми словами, за что ей большое спасибо. …»",
    "source": "https://prodoctorov.ru/odincovo/vrach/133221-ivanchenko/",
    "sourceName": "ПроДокторов",
    "rating": 5,
    "context": "Приём в «Альтамед-С» на бульваре Крылова, Одинцово."
  },
  {
    "slug": "pritula-aleksandr-vasilievich",
    "specialty": "Невролог",
    "patient": "Мержа Максим",
    "initials": "ММ",
    "date": "23 июля 2025",
    "quote": "«Спасибо доктору большое за РЕЦЕПТЫ!!!!»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/?page=2",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о враче в Альтамед-Голицыно."
  },
  {
    "slug": "panteleev-dmitry-lvovich",
    "specialty": "Уролог",
    "patient": "Пользователь НаПоправку",
    "initials": "П",
    "date": "25 ноября 2022",
    "quote": "«Дмитрий Львович - замечательный врач, хороший специалист. Лекарства и анализы назначает по делу, ничего лишнего…»",
    "source": "https://napopravku.ru/moskva/doctor-profile/panteleev-dmitrij-lvovich/",
    "sourceName": "НаПоправку",
    "rating": null,
    "context": "Отзыв о враче. Место приёма в отзыве не указано."
  },
  {
    "slug": "yurkov-pavel-sergeevich",
    "specialty": "УЗИ",
    "patient": "Пациент клиники «Исток»",
    "initials": "П",
    "date": "12 февраля 2022",
    "quote": "«…Павел Сергеевич очень внимательно исследовал, описал проблемные моменты, дал ценные рекомендации. …»",
    "source": "https://stomistok.ru/uzi-zhelchnogo-puzyirya/",
    "sourceName": "Клиника «Исток»",
    "rating": null,
    "context": "Отзыв о приёме в клинике «Исток», Звенигород."
  },
  {
    "slug": "belousova-viktoriya-gennadevna",
    "specialty": "Акушер-гинеколог",
    "patient": "Kseniya",
    "initials": "K",
    "date": "30 сентября 2025",
    "quote": "«Замечательный специалист, с большим опытом и индивидуальным подходом. Всегда всё подробно рассказывает и объясняет.»",
    "source": "https://yandex.ru/medicine/doctor/belousova_viktoriya_pAbFkZ9RDoH1O",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Отзыв о враче в Альтамед-Голицыно."
  },
  {
    "slug": "verbitskiy-igor-georgievich",
    "specialty": "Кардиолог",
    "patient": "Пользователь НаПоправку",
    "initials": "П",
    "date": "13 февраля 2025",
    "quote": "«…Врач с большой буквы, специалист своего дела! Побольше бы таких врачей!!!»",
    "source": "https://napopravku.ru/moskva/doctor-profile/verbickij-igor-georgievich/",
    "sourceName": "НаПоправку",
    "rating": null,
    "context": "Отзыв о наблюдении после стационара. Клиника не указана."
  },
  {
    "slug": "leduhovskaya-evgeniya-vladimirovna",
    "specialty": "Отоларинголог",
    "patient": "Пользователь НаПоправку",
    "initials": "П",
    "date": "10 января 2025",
    "quote": "«Профессионал! Были у других специалистов, не помогло. У Евгении Владимировны всё четко и по делу, без лишнего развода. …»",
    "source": "https://napopravku.ru/moskva/doctor-profile/leduhovskaya-evgeniya-vladimirovna/",
    "sourceName": "НаПоправку",
    "rating": null,
    "context": "Отзыв о враче. Место приёма в отзыве не указано."
  },
  {
    "slug": "sobolev-dmitry-vasilievich",
    "specialty": "Акушер-гинеколог",
    "patient": "Татьяна П.",
    "initials": "ТП",
    "date": "31 мая 2024",
    "quote": "«Очень внимательный, доброжелательный.»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/?page=2",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о враче в Альтамед-Голицыно."
  },
  {
    "slug": "motspan-viktor-nikitovich",
    "specialty": "УЗИ",
    "patient": "Сергей Дашевский",
    "initials": "СД",
    "date": "3 октября 2023",
    "quote": "«Хороший центр, всегда чисто, доброжелательные регистратор, хорошие врачи, особенно Моцпан врач УЗИ.»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/?page=3",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о враче в Альтамед-Голицыно."
  },
  {
    "slug": "dobrinskaya-lyudmila-viktorovna",
    "specialty": "Терапевт",
    "patient": "Мая7277",
    "initials": "М",
    "date": "1 июня 2020",
    "quote": "«Внимательные врачи, ходила на приём к терапевту Добринская. Л. В, очень приветливая, посмотрела, объяснила и дала рекомендации и обследование. …»",
    "source": "https://yandex.ru/medicine/doctor/dobrinskaya_lyudmila_Zjqu4cpVYVyDX",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Отзыв о враче в Альтамед-Голицыно."
  },
  {
    "slug": "bakuncheva-olesya-aleksandrovna",
    "specialty": "Хирург",
    "patient": "Бозюкова Яна",
    "initials": "БЯ",
    "date": "25 августа 2023",
    "quote": "«…потрясающий врач, спасла мой шов после кесарево сечения, золотые руки!»",
    "source": "https://yandex.ru/maps/org/altamed_golitsyno/1109627586/reviews/?page=2",
    "sourceName": "Яндекс Карты",
    "rating": 5,
    "context": "Отзыв о нескольких врачах клиники."
  },
  {
    "slug": "simankova-elena-viktorovna",
    "specialty": "Офтальмолог",
    "patient": "Пациент",
    "initials": "П",
    "date": "3 июля 2026",
    "quote": "«Замечательный врач. Внимательный. Обращалась неоднократно, все вопросы решались. Советую всем знакомым. Елена Викторовна, спасибо большое.»",
    "source": "https://doctu.ru/msk/doctor/simankova-e-v",
    "sourceName": "ДОКТУ",
    "rating": 5,
    "context": "Отзыв о враче. Место приёма в отзыве не указано."
  },
  {
    "slug": "gorshkova-vera-gordeevna",
    "specialty": "УЗИ",
    "patient": "Skype T.",
    "initials": "ST",
    "date": "21 июня 2025",
    "quote": "«…Спокойная, доброжелательная атмосфера. Опытные администраторы, прекрасные врачи. …»",
    "source": "https://yandex.ru/medicine/doctor/gorshkova_vera_HxG3CbPZGWwFl",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Общий отзыв о нескольких врачах; отдельная числовая оценка не подтверждена."
  },
  {
    "slug": "glutskaya-natalya-yuryevna",
    "specialty": "Гастроэнтеролог",
    "patient": "Skype T.",
    "initials": "ST",
    "date": "21 июня 2025",
    "quote": "«Эти врачи вызывают искреннее восхищение.»",
    "source": "https://yandex.ru/medicine/gastroehnterolog_golicyno",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Общий отзыв о нескольких врачах; отдельная числовая оценка не подтверждена."
  },
  {
    "slug": "kovalev-vasiliy-vasilievich",
    "specialty": "Терапевт",
    "patient": "Автор отзыва",
    "initials": "ЯК",
    "date": "30 октября 2023",
    "quote": "«Врач опытный , хороший профессионал , просто вежливый человек»",
    "source": "https://yandex.ru/medicine/terapevt_bolshie-viazemy",
    "sourceName": "Яндекс Карты",
    "rating": null,
    "context": "Отзыв о враче; автор и числовая оценка в доступном источнике не указаны."
  },
  {
    "slug": "chernova-alla-valerievna",
    "specialty": "Стоматолог",
    "patient": "Пациент",
    "initials": "П",
    "date": "9 мая 2023",
    "quote": "«…внимательному, аккуратному и доброму доктору!»",
    "source": "https://doctu.ru/msk/doctor/chernova-alla-valerevna",
    "sourceName": "ДОКТУ",
    "rating": 5,
    "context": "Отзыв о враче на ДОКТУ; клиника приёма в отзыве не указана."
  },
  {
    "slug": "daukshis-sergey-mironovich",
    "specialty": "Гастроэнтеролог",
    "patient": "Пользователь НаПоправку",
    "initials": "НП",
    "date": "13 июля 2026",
    "quote": "«Удивительный профессионал! Редкий в наше время, рекомендую.»",
    "source": "https://napopravku.ru/moskva/doctor-profile/daukshis-sergey-mironovich-gastroenterolog/",
    "sourceName": "НаПоправку",
    "rating": 5,
    "context": "Отзыв о враче на НаПоправку; клиника приёма не указана."
  },
  {
    "slug": "anankina-irina-ivanovna",
    "specialty": "Офтальмолог",
    "patient": "Пациент",
    "initials": "П",
    "date": "23 июня 2017",
    "quote": "«…очень грамотный, достаточно опытный и высококвалифицированный офтальмолог…»",
    "source": "https://doctu.ru/msk/doctor/anankina-irina-ivanovna",
    "sourceName": "ДОКТУ",
    "rating": 5,
    "context": "Отзыв о враче на ДОКТУ; клиника приёма в отзыве не указана."
  },
  {
    "slug": "kurylev-valeriy-nikolaevich",
    "specialty": "Невролог",
    "patient": "Пациент ПроДокторов",
    "initials": "П",
    "date": "28 августа 2022",
    "quote": "«…четкое, по делу, но человечное и терпеливое…»",
    "source": "https://prodoctorov.ru/moskva/vrach/465593-kurylev/",
    "sourceName": "ПроДокторов",
    "rating": 4.3,
    "context": "Отзыв о приёме в другой клинике: ГКБ им. Жадкевича."
  },
  {
    "slug": "komashko-kseniya-vladimirovna",
    "specialty": "Стоматолог-терапевт, стоматолог-ортопед",
    "patient": "Пациент ПроДокторов",
    "initials": "П",
    "date": "26 февраля 2021",
    "quote": "«Всё рассказывает, во время лечения, что будет после…»",
    "source": "https://prodoctorov.ru/odincovo/vrach/171669-komashko/",
    "sourceName": "ПроДокторов",
    "rating": 5,
    "context": "Отзыв о приёме в другой клинике: поликлиника Барвихи."
  }
];

export const homeDoctorReviews: HomeDoctorReview[] = reviewedDoctors.flatMap(review => {
  const doctor = doctors.find(item => item.slug === review.slug);
  return doctor ? [{ ...review, doctor: doctor.name, photo: doctor.photo }] : [];
});
