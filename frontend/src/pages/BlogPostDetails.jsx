import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, User, ChevronLeft } from 'lucide-react';
import api from '../utils/api';
import Loader from '../components/Loader';
import { useLocale } from '../context/LocaleContext';

export default function BlogPostDetails() {
  const { t } = useLocale();
  const { slug } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogPost();
  }, [slug]);

  const fetchBlogPost = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/blog_posts/${slug}`);
      setBlog(response.data);
    } catch (err) {
      console.error('Error fetching blog post details:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;

  if (!blog) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-800">{t('blog.notFound')}</h2>
        <Link to="/blog" className="mt-4 inline-block bg-orange-600 text-white px-6 py-2 rounded-full text-sm">
          {t('blog.backToBlogs')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 text-left space-y-6">
      <Link to="/blog" className="inline-flex items-center text-xs font-bold text-orange-600 hover:text-orange-700 gap-0.5">
        <ChevronLeft className="w-4 h-4" /> {t('blog.backToBlogs')}
      </Link>

      <div className="space-y-4 pb-4 border-b border-orange-50/60">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 leading-tight">{blog.title}</h1>
        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {new Date(blog.published_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" /> {t('blog.by')} {blog.author}
          </span>
        </div>
      </div>

      {/* Renders content paragraphs split by newlines */}
      <article className="prose prose-orange max-w-none text-slate-700 text-sm leading-relaxed space-y-4">
        {blog.content.split('\n\n').map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </article>
    </div>
  );
}
