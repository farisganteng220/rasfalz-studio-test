import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, Check, Copy, ArrowLeft } from 'lucide-react';
import { NewsArticle } from '../../config/siteConfig';
import { useDeviceStore } from '../../store/useDeviceStore';
import { useTranslation } from '../../i18n';

export interface ArticleReaderProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export const ArticleReader: React.FC<ArticleReaderProps> = ({ article, onClose }) => {
  const { t } = useTranslation();
  const { playHapticClick } = useDeviceStore();
  const shouldReduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Lock body scroll when reader is open
  useEffect(() => {
    if (article) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [article]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const totalScroll = scrollHeight - clientHeight;
    if (totalScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    const currentProgress = (scrollTop / totalScroll) * 100;
    setScrollProgress(Math.min(100, Math.max(0, currentProgress)));
  };

  const handleCopyLink = async () => {
    playHapticClick?.();
    try {
      const shareUrl = `${window.location.origin}/news?article=${article?.id || ''}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <AnimatePresence>
      {article && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={article.title}
          className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6"
        >
          {/* Dim & Blur Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Reading Container Sheet */}
          <motion.div
            ref={containerRef}
            onScroll={handleScroll}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, scale: shouldReduceMotion ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 15, scale: shouldReduceMotion ? 1 : 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 w-full h-full md:h-auto md:max-h-[90vh] md:max-w-2xl bg-white dark:bg-[#0D0E11] text-neutral-900 dark:text-white border-0 md:border md:border-black/10 dark:md:border-white/[0.08] rounded-none md:rounded-[15px] flex flex-col overflow-y-auto overflow-x-hidden shadow-2xl select-text"
          >
            {/* Hairline 2px Reading Progress Bar (Sticky Top) */}
            <div className="sticky top-0 left-0 right-0 h-[2.5px] bg-neutral-200 dark:bg-neutral-900 z-30 w-full shrink-0">
              <div
                className="h-full bg-[#D71920] transition-all duration-75"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>

            {/* Top Bar Reader */}
            <div
              className="sticky top-[2.5px] z-20 bg-white/90 dark:bg-[#0D0E11]/90 backdrop-blur-md px-4 sm:px-8 py-3.5 border-b border-black/10 dark:border-white/[0.06] flex items-center justify-between shrink-0 select-none"
              style={{
                paddingTop: 'max(env(safe-area-inset-top, 0px), 12px)',
              }}
            >
              {/* Back/Close Button: [ESC / TUTUP] */}
              <button
                type="button"
                onClick={() => {
                  playHapticClick?.();
                  onClose();
                }}
                className="flex items-center gap-2 text-xs font-mono text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors cursor-pointer group px-2 py-1 -ml-2 rounded-[10px] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
                title={t('news_app.close_reader_title')}
                aria-label={t('news_app.close_article_aria')}
              >
                <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
                <span className="font-medium tracking-wider">{t('news_app.close_esc')}</span>
              </button>

              {/* Micro Category Tag */}
              <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono tracking-widest text-neutral-500 dark:text-neutral-400 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D71920]" />
                <span>DISPATCH // {article.category}</span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer select-none active:scale-95 ${
                    copied
                      ? 'bg-[#D71920] text-white font-semibold shadow-sm'
                      : 'bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-neutral-700 dark:text-neutral-300 border border-black/10 dark:border-white/10'
                  }`}
                  title={t('news_app.copy_link_title')}
                >
                  {copied ? (
                    <>
                      <Check size={12} strokeWidth={2.5} />
                      <span className="font-semibold">{t('news_app.copied')}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>{t('news_app.copy_link_btn')}</span>
                    </>
                  )}
                </button>

                {/* Mobile close button (Top-Right thumb zone) */}
                <button
                  type="button"
                  onClick={() => {
                    playHapticClick?.();
                    onClose();
                  }}
                  className="md:hidden w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white active:scale-95 transition-all cursor-pointer"
                  title={t('news_app.close_btn')}
                  aria-label={t('news_app.close_article_aria')}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Article Body Content */}
            <div className="p-5 sm:p-8 md:p-10 space-y-6 flex-1">
              {/* Micro Metadata Banner */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-500 dark:text-neutral-400 tracking-wider uppercase">
                <span className="text-[#D71920] font-semibold">{article.category}</span>
                <span>//</span>
                <span>{article.date}</span>
                <span>//</span>
                <span>{article.readTime}</span>
              </div>

              {/* Big Headline */}
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-neutral-900 dark:text-white leading-tight font-sans">
                {article.title}
              </h1>

              {/* Excerpt Blockquote */}
              {article.excerpt && (
                <div className="border-l-2 border-[#D71920] pl-4 py-1.5 bg-black/[0.02] dark:bg-white/[0.02] rounded-r-[10px]">
                  <p className="text-sm md:text-base font-sans font-medium text-neutral-700 dark:text-neutral-300 leading-relaxed italic">
                    &ldquo;{article.excerpt}&rdquo;
                  </p>
                </div>
              )}

              {/* Cover Image (if present) */}
              {article.coverImage && (
                <div className="aspect-[16/9] w-full rounded-[15px] overflow-hidden bg-neutral-950 border border-black/10 dark:border-white/[0.08] shadow-md">
                  <img
                    src={article.coverImage}
                    alt={article.title}
                    className="w-full h-full object-cover grayscale contrast-125 hover:grayscale-0 transition-all duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=85';
                    }}
                  />
                </div>
              )}

              {/* Article Text Content */}
              <div className="pt-2 text-neutral-800 dark:text-neutral-300 font-sans leading-relaxed text-[15px] sm:text-base space-y-4 whitespace-pre-line border-t border-black/10 dark:border-white/[0.06]">
                {article.content}
              </div>

              {/* Footer Dispatch Tag & Finish Action */}
              <div
                className="pt-10 pb-6 border-t border-black/10 dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 select-none"
                style={{
                  paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 24px)',
                }}
              >
                <div className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                  RASFALZ STUDIO // ARCHIVE DISPATCH #{article.id.toUpperCase()}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playHapticClick?.();
                    onClose();
                  }}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-neutral-900 text-white font-sans text-xs font-semibold hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 active:scale-[0.98] transition-all cursor-pointer shadow-md"
                >
                  {t('news_app.finish_reading')}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ArticleReader;
