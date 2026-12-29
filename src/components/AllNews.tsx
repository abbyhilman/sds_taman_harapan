import React from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, User, Newspaper } from "lucide-react";
import { supabase } from "../lib/supabase";
import { NewsCardSkeleton } from "../ui/Skeleton";
import { SafeImage } from "../ui/SafeImage";

interface NewsItem {
  id: string;
  title: string;
  content: string;
  thumbnail_url: string | null;
  published_date: string | null;
  author: string | null;
}

const formatDate = (value: string | null) => {
  if (!value) return "Tanggal belum tersedia";
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
};

const AllNews: React.FC = () => {
  const navigate = useNavigate();
  const [news, setNews] = React.useState<NewsItem[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("news")
        .select("id,title,content,thumbnail_url,published_date,author")
        .order("published_date", { ascending: false });
      if (error) console.error("Error fetching news:", error.message);
      else setNews(data || []);
      setLoading(false);
    };
    fetchNews();
  }, []);

  if (loading) {
    return (
      <section className="pt-28 pb-16 relative min-h-screen overflow-hidden bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <NewsCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-28 pb-16 relative min-h-screen overflow-hidden">
      <img src="/images/bg_tamhar.png" alt="" aria-hidden="true" className="w-full h-full object-cover opacity-90 absolute top-0 left-0 z-0" />
      <div className="absolute inset-0 bg-slate-950/30 z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-left pl-4">Berita Terbaru</h2>
        <div className="flex items-center mb-8 pl-4">
          <span className="text-2xl font-semibold text-white mr-2">✨</span>
          <span className="w-16 h-1 bg-orange-500 rounded-full"></span>
        </div>

        {news.length === 0 ? (
          <div className="rounded-2xl bg-white/90 p-8 text-center text-gray-700">Belum ada berita yang tersedia.</div>
        ) : (
          <div className="flex flex-col md:flex-row justify-between w-full gap-6">
            <div className="md:w-1/3 w-full flex justify-center md:justify-start animate-fade-in">
              <img src="/images/img_school_news.png" alt="Ilustrasi berita sekolah" className="w-full h-auto rounded-lg border-4 border-orange-500 shadow-md" loading="lazy" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:w-2/3 w-full animate-fade-in">
              {news.map((item) => (
                <article key={item.id} className="overflow-hidden transition-transform duration-300 transform hover:-translate-y-1 hover:shadow-2xl rounded-xl bg-white">
                  <div className="relative h-44 sm:h-52 overflow-hidden bg-slate-100">
                    <SafeImage
                      src={item.thumbnail_url}
                      alt={item.title}
                      wrapperClassName="w-full h-full"
                      className="transition-transform duration-700 hover:scale-110"
                      fallbackIcon={<Newspaper className="h-12 w-12 text-slate-300" />}
                      fallbackText="Gambar berita tidak tersedia"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                    <div className="absolute top-3 left-3 bg-white/90 px-3 py-1 rounded-full text-xs font-medium text-gray-700 flex items-center">
                      <Calendar className="h-3.5 w-3.5 mr-1 text-orange-600" />
                      {formatDate(item.published_date)}
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="mb-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <User className="h-3.5 w-3.5" />
                      {item.author || "Admin"}
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-3">{(item.content || "").substring(0, 120)}...</p>
                    <button onClick={() => navigate(`/news/${item.id}`)} className="text-sm font-semibold text-orange-600 hover:text-orange-700">
                      Baca Selengkapnya →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      <style>{`
        .animate-fade-in { animation: fadeIn 0.8s ease-in-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </section>
  );
};

export default AllNews;