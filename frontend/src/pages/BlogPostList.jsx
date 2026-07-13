import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, User, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function BlogPostList() {
  const { t } = useLocale();
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await api.get('/blog_posts');
      setBlogs(response.data);
    } catch (err) {
      console.error('Error fetching blog list:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <h1 className="text-3xl font-extrabold text-slate-800 mb-2 flex items-center gap-2">
        <BookOpen className="w-7 h-7 text-orange-600" />
        {t('blog.title')}
      </h1>
      <p className="text-slate-500 text-sm mb-8">{t('blog.description')}</p>

      {blogs.length === 0 ? (
        <p className="text-slate-400 bg-slate-50 p-6 rounded-xl text-center">{t('blog.noArticles')}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.map((blog) => (
            <div key={blog.id} className="bg-white border border-orange-50/50 rounded-2xl overflow-hidden hover:shadow-xs transition-shadow flex flex-col h-full">
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center space-x-2 text-[10px] text-orange-600 font-bold uppercase mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(blog.published_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>

                <h3 className="font-bold text-slate-800 text-base hover:text-orange-600 line-clamp-2 mb-2">
                  <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                </h3>

                <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed mb-4">
                  {blog.content}
                </p>

                <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5" /> {t('blog.by')} {blog.author}
                  </span>
                  <Link to={`/blog/${blog.slug}`} className="text-orange-600 font-bold hover:text-orange-700 flex items-center gap-0.5">
                    {t('blog.readMore')} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
