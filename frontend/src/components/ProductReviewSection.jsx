import React, { useState } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { useLocale } from '../context/LocaleContext';

export default function ProductReviewSection({ productId, initialReviews = [], onReviewAdded }) {
  const { t } = useLocale();
  const { isAuthenticated, user } = useAuth();
  const [reviews, setReviews] = useState(initialReviews);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setSubmitting(true);

    try {
      const response = await api.post(`/products/${productId}/reviews`, {
        rating,
        title,
        comment,
      });

      setReviews([response.data, ...reviews]);
      setTitle('');
      setComment('');
      setRating(5);
      setSuccess(true);
      if (onReviewAdded) onReviewAdded();
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.errors?.join(', ') || 'Failed to submit review. You may have already reviewed this product.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-orange-50/60 p-6 md:p-8 mt-8">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-orange-600" />
        {t('productReview.title')} ({reviews.length})
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Review Submission Form */}
        <div className="lg:col-span-1 border-r border-orange-50/60 lg:pr-8">
          <h3 className="font-semibold text-slate-800 text-base mb-4">{t('productReview.writeReview')}</h3>

          {isAuthenticated ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded-lg border border-red-100">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 text-green-700 text-xs p-3 rounded-lg border border-green-100">
                  {t('productReview.successMessage')}
                </div>
              )}

              {/* Star Rating Select */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">{t('productReview.yourRating')}</label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className="cursor-pointer focus:outline-none"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= (hoverRating || rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Title input */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">{t('productReview.reviewTitle')}</label>
                <input
                  type="text"
                  required
                  placeholder={t('productReview.reviewTitlePlaceholder')}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none focus:border-transparent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Comments input */}
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">{t('productReview.detailedComment')}</label>
                <textarea
                  rows={4}
                  required
                  placeholder={t('productReview.commentPlaceholder')}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none focus:border-transparent"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 rounded-lg text-sm transition-all disabled:opacity-50 cursor-pointer"
              >
                {submitting ? t('productReview.submitting') : t('productReview.submitReview')}
              </button>
            </form>
          ) : (
            <div className="bg-orange-50/50 rounded-xl p-4 text-center border border-orange-100/50">
              <p className="text-sm text-slate-600 mb-3">{t('productReview.signInToReview')}</p>
              <a
                href="/login"
                className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-medium px-4 py-1.5 rounded-lg text-xs transition-colors"
              >
                {t('productReview.signIn')}
              </a>
            </div>
          )}
        </div>

        {/* Right Col: Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          {reviews.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">{t('productReview.noReviews')}</p>
            </div>
          ) : (
            <div className="divide-y divide-orange-50/60 max-h-[450px] overflow-y-auto pr-2">
              {reviews.map((rev, idx) => (
                <div key={rev.id || idx} className="py-4 first:pt-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-slate-800 text-sm">{rev.title}</span>
                    <div className="flex items-center text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating ? 'fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-xxs text-slate-400 mb-2">
                    <span className="font-medium">{rev.user_name || t('productReview.customer')}</span>
                    <span>•</span>
                    <span>{new Date(rev.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
