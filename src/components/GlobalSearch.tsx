import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, X, AppWindow, Briefcase, FileText, ShoppingBag, ArrowRight } from 'lucide-react';
import { useWindowStore } from '../store/useWindowStore';
import { useTranslation } from '../i18n';
import { APPS } from '../data/apps';
import { PROJECTS } from '../data/projects';
import { ARTICLES } from '../data/articles';
import { PRODUCTS } from '../data/products';

export const GlobalSearch: React.FC = () => {
  const { t } = useTranslation();
  const { isSearchOpen, toggleSearch, openWindow } = useWindowStore();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  // Keyboard shortcut listener for Ctrl+K, Cmd+K, or '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleSearch();
      } else if (e.key === '/' && !isSearchOpen) {
        const activeTag = document.activeElement?.tagName.toLowerCase();
        if (activeTag !== 'input' && activeTag !== 'textarea') {
          e.preventDefault();
          toggleSearch(true);
        }
      } else if (e.key === 'Escape' && isSearchOpen) {
        toggleSearch(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, toggleSearch]);

  const searchResults = useMemo(() => {
    const appCat = t('global_search.category_app');
    const projCat = t('global_search.category_project');
    const artCat = t('global_search.category_article');
    const prodCat = t('global_search.category_product');

    if (!query.trim()) {
      return APPS.slice(0, 5).map((app) => {
        const appName = t(`apps.${app.id}.name` as any) || app.name;
        const appDesc = t(`apps.${app.id}.description` as any) || app.description;
        return {
          id: app.id,
          title: appName,
          category: appCat,
          subtitle: appDesc,
          icon: AppWindow,
          action: () => {
            openWindow(app.id, appName);
            navigate(app.route);
            toggleSearch(false);
          },
        };
      });
    }

    const q = query.toLowerCase();
    const results: {
      id: string;
      title: string;
      category: string;
      subtitle: string;
      icon: React.ElementType;
      action: () => void;
    }[] = [];

    // Search Apps
    APPS.forEach((app) => {
      const appName = t(`apps.${app.id}.name` as any) || app.name;
      const appDesc = t(`apps.${app.id}.description` as any) || app.description;
      if (
        appName.toLowerCase().includes(q) ||
        appDesc.toLowerCase().includes(q) ||
        app.name.toLowerCase().includes(q)
      ) {
        results.push({
          id: `app-${app.id}`,
          title: appName,
          category: appCat,
          subtitle: appDesc,
          icon: AppWindow,
          action: () => {
            openWindow(app.id, appName);
            navigate(app.route);
            toggleSearch(false);
          },
        });
      }
    });

    // Search Projects
    PROJECTS.forEach((proj) => {
      if (
        proj.title.toLowerCase().includes(q) ||
        proj.subtitle.toLowerCase().includes(q) ||
        proj.category.toLowerCase().includes(q)
      ) {
        results.push({
          id: `proj-${proj.id}`,
          title: proj.title,
          category: `${projCat} (${proj.category})`,
          subtitle: proj.subtitle,
          icon: Briefcase,
          action: () => {
            openWindow('portfolio', t('apps.portfolio.name'));
            navigate('/portfolio');
            toggleSearch(false);
          },
        });
      }
    });

    // Search Articles
    ARTICLES.forEach((art) => {
      if (art.title.toLowerCase().includes(q) || art.category.toLowerCase().includes(q)) {
        results.push({
          id: `art-${art.id}`,
          title: art.title,
          category: artCat,
          subtitle: art.excerpt,
          icon: FileText,
          action: () => {
            openWindow('news', t('apps.news.name'));
            navigate('/news');
            toggleSearch(false);
          },
        });
      }
    });

    // Search Products
    PRODUCTS.forEach((prod) => {
      if (prod.name.toLowerCase().includes(q) || prod.category.toLowerCase().includes(q)) {
        results.push({
          id: `prod-${prod.id}`,
          title: prod.name,
          category: `${prodCat} (${prod.formattedPrice})`,
          subtitle: prod.description,
          icon: ShoppingBag,
          action: () => {
            openWindow('shop', t('apps.shop.name'));
            navigate('/shop');
            toggleSearch(false);
          },
        });
      }
    });

    return results;
  }, [query, openWindow, navigate, toggleSearch, t]);

  const handleSelectResult = (index: number) => {
    const item = searchResults[index];
    if (item) {
      item.action();
    }
  };

  const handleKeyDownInInput = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < searchResults.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : searchResults.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectResult(selectedIndex);
    }
  };

  if (!isSearchOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex justify-center pt-16 px-4 bg-black/60 backdrop-blur-md">
        <div className="absolute inset-0" onClick={() => toggleSearch(false)} />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="relative w-full max-w-xl rounded-[15px] bg-white/95 dark:bg-[#1C1D21]/95 border border-black/10 dark:border-white/10 shadow-2xl text-neutral-900 dark:text-white overflow-hidden z-10 flex flex-col max-h-[75vh]"
          role="dialog"
          aria-modal="true"
          aria-label={t('dock.search')}
        >
          {/* Search Input Bar */}
          <div className="p-4 border-b border-black/10 dark:border-white/10 flex items-center gap-3 bg-black/[0.02] dark:bg-black/20">
            <Search size={18} className="text-accent flex-shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDownInInput}
              placeholder={t('global_search.placeholder')}
              className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-neutral-400 focus:outline-none"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 rounded-full text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                aria-label={t('common.clear')}
              >
                <X size={15} />
              </button>
            )}
            <kbd className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] bg-black/5 dark:bg-white/10 text-neutral-600 dark:text-neutral-400 border border-black/10 dark:border-white/10">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {searchResults.length === 0 ? (
              <div className="p-8 text-center text-xs text-neutral-500 dark:text-neutral-400 space-y-1">
                <p className="font-semibold text-neutral-800 dark:text-neutral-200">
                  {t('global_search.empty_title')}
                </p>
                <p>{t('global_search.empty_desc')}</p>
              </div>
            ) : (
              searchResults.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = selectedIndex === idx;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectResult(idx)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full text-left p-3 rounded-[15px] flex items-center justify-between transition-colors ${
                      isSelected ? 'bg-accent/15 border border-accent/30 text-neutral-900 dark:text-white' : 'hover:bg-black/5 dark:hover:bg-white/5 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <div className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center flex-shrink-0 text-accent">
                        <Icon size={15} />
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                            {item.title}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-black/5 text-neutral-600 dark:bg-white/10 dark:text-neutral-400">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <ArrowRight size={14} className="text-neutral-400 dark:text-neutral-500 flex-shrink-0 ml-2" />
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Shortcuts */}
          <div className="p-2.5 px-4 border-t border-black/5 dark:border-white/5 bg-black/[0.03] dark:bg-black/30 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
            <span>{t('global_search.hint_navigate')}: ↑ ↓ Enter</span>
            <span>Shortcut: Ctrl+K / Cmd+K</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default GlobalSearch;
