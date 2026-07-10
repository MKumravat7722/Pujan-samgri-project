import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RotateCcw, Flame, Award, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [latestBlogs, setLatestBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      const featuredRes = await api.get('/products?featured=true&limit=4');
      setFeaturedProducts(featuredRes.data.products);

      const bestRes = await api.get('/products?best_selling=true&limit=4');
      setBestSellers(bestRes.data.products);

      const blogRes = await api.get('/blog_posts');
      setLatestBlogs(blogRes.data.slice(0, 3));
    } catch (error) {
      console.error('Error fetching homepage data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullPage />;

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent rounded-3xl overflow-hidden py-16 px-6 sm:px-12 lg:px-20 mt-6 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 space-y-6 text-left max-w-xl">
          <span className="bg-orange-100 text-orange-800 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            100% Organic & Divine
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 leading-tight">
            Bring Purity and Devotion to Your Home
          </h1>
          <p className="text-slate-600 text-base">
            Authentic Pujan Samagri, premium incense, cow ghee, fresh groceries, and festival needs. Specially curated and securely packaged to preserve purity.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/products"
              className="bg-orange-600 hover:bg-orange-700 text-white font-semibold px-8 py-3 rounded-full text-sm shadow-md transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Shop Now
            </Link>
            <Link
              to="/about"
              className="bg-white hover:bg-orange-50 text-slate-700 font-semibold px-8 py-3 rounded-full text-sm border border-orange-200 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Our Story
            </Link>
          </div>
        </div>

        <div className="flex-1 w-full max-w-md md:max-w-lg">
          <img
            src="https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=800&q=80"
            alt="Divya Pooja rituals"
            className="rounded-2xl shadow-xl w-full h-[320px] object-cover border-4 border-white"
          />
        </div>
      </section>

      {/* Trust Badges */}
      <section className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-orange-50/50 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><ShieldCheck className="w-6 h-6" /></div>
          <div className="text-left">
            <h4 className="font-bold text-slate-800 text-sm">100% Pure & Sacred</h4>
            <p className="text-slate-500 text-xs">Quality assured ritual essentials</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-orange-50/50 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><Truck className="w-6 h-6" /></div>
          <div className="text-left">
            <h4 className="font-bold text-slate-800 text-sm">Express Shipping</h4>
            <p className="text-slate-500 text-xs">Free delivery above ₹500</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-orange-50/50 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><RotateCcw className="w-6 h-6" /></div>
          <div className="text-left">
            <h4 className="font-bold text-slate-800 text-sm">Easy Returns</h4>
            <p className="text-slate-500 text-xs">7-day hassle free refund</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-orange-50/50 flex items-center space-x-4">
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl"><Award className="w-6 h-6" /></div>
          <div className="text-left">
            <h4 className="font-bold text-slate-800 text-sm">Local Farms</h4>
            <p className="text-slate-500 text-xs">Sourced directly from farmers</p>
          </div>
        </div>
      </section>

      {/* Category Shortcuts */}
      <section className="max-w-7xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Shop by Categories</h2>
        <p className="text-slate-500 text-sm mb-8">Handpicked collections crafted for your daily prayers and kitchen needs</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          <Link
            to="/products?category=pooja-samagri"
            className="group block relative rounded-2xl overflow-hidden shadow-xs border border-orange-100 h-64 cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1609137144814-7e9b06857997?auto=format&fit=crop&w=600&q=80"
              alt="Pooja Samagri"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-white font-bold text-lg">Pujan Samagri</h3>
              <p className="text-orange-200 text-xs flex items-center gap-1 mt-1">
                Explore Items <ArrowRight className="w-3 h-3" />
              </p>
            </div>
          </Link>

          <Link
            to="/products?category=groceries-staple"
            className="group block relative rounded-2xl overflow-hidden shadow-xs border border-orange-100 h-64 cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=80"
              alt="Groceries"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-white font-bold text-lg">Daily Groceries</h3>
              <p className="text-orange-200 text-xs flex items-center gap-1 mt-1">
                Explore Items <ArrowRight className="w-3 h-3" />
              </p>
            </div>
          </Link>

          <Link
            to="/products?category=sweets-dry-fruits"
            className="group block relative rounded-2xl overflow-hidden shadow-xs border border-orange-100 h-64 cursor-pointer"
          >
            <img
              src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
              alt="Sweets & Dry Fruits"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-white font-bold text-lg">Sweets & Dry Fruits</h3>
              <p className="text-orange-200 text-xs flex items-center gap-1 mt-1">
                Explore Items <ArrowRight className="w-3 h-3" />
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-8">
            <div className="text-left">
              <h2 className="text-3xl font-extrabold text-slate-800 flex items-center gap-2">
                <Flame className="w-6 h-6 text-orange-600 fill-orange-600" />
                Featured Picks
              </h2>
              <p className="text-slate-500 text-sm mt-1">Premium pure products handpicked for you</p>
            </div>
            <Link to="/products?featured=true" className="text-orange-600 hover:text-orange-700 font-bold text-sm flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 bg-orange-50/30 rounded-3xl py-12 border border-orange-50/50">
          <div className="flex justify-between items-end mb-8 px-4">
            <div className="text-left">
              <h2 className="text-3xl font-extrabold text-slate-800">Best Sellers</h2>
              <p className="text-slate-500 text-sm mt-1">Our customers most loved products</p>
            </div>
            <Link to="/products?best_selling=true" className="text-orange-600 hover:text-orange-700 font-bold text-sm flex items-center gap-1 transition-colors">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Blog Posts */}
      {latestBlogs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-8">
            <div className="text-left">
              <h2 className="text-3xl font-extrabold text-slate-800">Devotional & Wellness Blogs</h2>
              <p className="text-slate-500 text-sm mt-1">Tips on ayurveda, puja checklist, and spiritual health</p>
            </div>
            <Link to="/blog" className="text-orange-600 hover:text-orange-700 font-bold text-sm flex items-center gap-1 transition-colors">
              Read All Blogs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestBlogs.map((blog) => (
              <div key={blog.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow text-left flex flex-col h-full">
                <div className="p-6 flex flex-col flex-1">
                  <span className="text-xxs text-orange-600 font-bold tracking-wider uppercase mb-2">
                    {new Date(blog.published_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <h3 className="font-bold text-slate-800 text-base hover:text-orange-600 line-clamp-2 mb-2">
                    <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                  </h3>
                  <p className="text-slate-500 text-xs line-clamp-3 leading-relaxed mb-4">
                    {blog.content}
                  </p>
                  <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center text-xxs text-slate-400">
                    <span>By {blog.author}</span>
                    <Link to={`/blog/${blog.slug}`} className="text-orange-600 font-bold hover:text-orange-700 flex items-center gap-0.5">
                      Read More <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
