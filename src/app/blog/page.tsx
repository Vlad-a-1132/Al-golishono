import Image from 'next/image';
import Link from 'next/link';
import { articles } from '@/data/static-data';

export const metadata = {
  title: 'Блог - Медицинские статьи и новости | Медицинский центр Альтамед Голицыно',
  description: 'Блог медицинского центра Альтамед Голицыно - медицинские статьи, новости о здоровье, советы врачей, полезная информация о профилактике заболеваний и здоровом образе жизни.',
  keywords: [
    'медицинские статьи Голицыно',
    'новости о здоровье Голицыно',
    'советы врачей Голицыно',
    'медицинский блог Голицыно',
    'статьи о здоровье Голицыно',
    'профилактика заболеваний Голицыно',
    'здоровый образ жизни Голицыно',
    'блог Альтамед Голицыно',
    'Московская область медицинские статьи',
    'Голицыно новости о здоровье'
  ],
  openGraph: {
    title: 'Блог - Медицинские статьи и новости | Медицинский центр Альтамед Голицыно',
    description: 'Блог медицинского центра Альтамед Голицыно - медицинские статьи, новости о здоровье, советы врачей, полезная информация.',
    url: 'https://altamed-s.ru/blog',
    siteName: 'Альтамед Голицыно',
    locale: 'ru_RU',
    type: 'website',
  },
  alternates: {
    canonical: 'https://altamed-s.ru/blog',
  },
};

const articleCategories = [
  { slug: 'prevention', name: 'Профилактика' },
  { slug: 'children', name: 'Детское здоровье' },
  { slug: 'nutrition', name: 'Питание' },
  { slug: 'seasonal', name: 'Сезонные заболевания' },
];

export default function BlogPage({ searchParams }: { searchParams?: { category?: string } }) {
  const activeCategory = articleCategories.find(category => category.slug === searchParams?.category);
  const visibleArticles = activeCategory ? articles.filter(article => article.category === activeCategory.name) : articles;

  return (
    <div className="flex flex-col min-h-full">
      {/* Hero Section */}
      <section className="bg-blue-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-blue-900 mb-6">Медицинский блог</h1>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Полезные статьи, советы и рекомендации от наших врачей для поддержания вашего здоровья
            </p>
          </div>
        </div>
      </section>

      {/* Articles List */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeCategory && <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">{activeCategory.name}</h2><Link href="/blog" className="text-emerald-700 underline">Все статьи</Link></div>}
          {visibleArticles.length === 0 && <p className="py-8 text-gray-600">В этой категории пока нет опубликованных статей.</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleArticles.map((article) => (
              <div key={article.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition border border-gray-100">
                <div className="relative h-48 w-full">
                  <Image 
                    src={article.image} 
                    alt={article.title} 
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="p-6">
                  <div className="text-sm text-gray-500 mb-2"><time dateTime={article.date}>{new Date(article.date).toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' })}</time> | {article.author}</div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-3">{article.title}</h2>
                  <p className="text-gray-600 mb-4">{article.excerpt}</p>
                  <Link href={`/blog/${article.id}`} className="text-blue-600 font-medium hover:text-blue-700 transition">
                    Читать полностью →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Категории статей</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Ознакомьтесь со статьями по различным медицинским направлениям
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {articleCategories.map(category => (
              <Link key={category.slug} href={`/blog?category=${category.slug}`} className="bg-white p-5 rounded-lg shadow-sm hover:shadow-md transition text-center">
                <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                <p className="text-gray-600 text-sm">Статей: {articles.filter(article => article.category === category.name).length}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Subscribe Section */}
      <section className="py-16 bg-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-4">Подпишитесь на нашу рассылку</h2>
            <p className="text-lg mb-8 max-w-3xl mx-auto">
              Получайте свежие статьи и полезные советы от наших специалистов прямо на вашу электронную почту
            </p>
            <div className="max-w-md mx-auto">
              <form className="flex flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  placeholder="Ваш email"
                  className="px-4 py-3 rounded-md text-gray-900 flex-1"
                />
                <button type="submit" className="bg-blue-800 text-white px-6 py-3 rounded-md font-medium hover:bg-blue-900 transition whitespace-nowrap">
                  Подписаться
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
