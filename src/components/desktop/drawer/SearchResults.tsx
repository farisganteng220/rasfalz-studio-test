import React from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { AppDefinition, ProjectItem, ArticleItem, ProductItem } from '../../../types';
import { AppIcon } from './AppIcon';

export interface SearchResultsProps {
  query: string;
  matchedApps: AppDefinition[];
  matchedProjects: ProjectItem[];
  matchedArticles: ArticleItem[];
  matchedProducts: ProductItem[];
  onOpenApp: (app: AppDefinition) => void;
  onOpenProject: (project: ProjectItem) => void;
  onOpenArticle: (article: ArticleItem) => void;
  onOpenProduct: (product: ProductItem) => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  query,
  matchedApps,
  matchedProjects,
  matchedArticles,
  matchedProducts,
  onOpenApp,
  onOpenProject,
  onOpenArticle,
  onOpenProduct,
}) => {
  const totalCount =
    matchedApps.length +
    matchedProjects.length +
    matchedArticles.length +
    matchedProducts.length;

  if (totalCount === 0) {
    return (
      <div className="w-full max-w-xl mx-auto py-16 flex flex-col items-center justify-center text-center space-y-3">
        <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center text-white/60">
          <Search size={24} />
        </div>
        <h3 className="text-base font-medium text-white">Tidak ada hasil</h3>
        <p className="text-xs text-white/60">
          No results for "{query}". Coba kata kunci lain atau periksa ejaan.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        borderRadius: '15px',
        background: 'rgba(255, 255, 255, 0.16)',
        backdropFilter: 'blur(30px)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.35)',
      }}
      className="w-full max-w-2xl mx-auto p-6 max-h-[65vh] overflow-y-auto space-y-6 select-none"
    >
      {/* 1. Apps Group */}
      {matchedApps.length > 0 && (
        <div className="space-y-3">
          <div className="text-[11px] font-mono tracking-wider text-white/70 uppercase font-semibold">
            APPLICATIONS ({matchedApps.length})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {matchedApps.slice(0, 6).map((app) => (
              <button
                key={app.id}
                onClick={() => onOpenApp(app)}
                className="flex items-center gap-3 p-2.5 rounded-[15px] bg-white/10 hover:bg-white/20 transition-all text-left group"
              >
                <AppIcon app={app} size={42} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{app.name}</div>
                  <div className="text-[10px] text-white/60 truncate font-mono">{app.group}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Projects Group */}
      {matchedProjects.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-[11px] font-mono tracking-wider text-white/70 uppercase font-semibold">
            PORTFOLIO PROJECTS ({matchedProjects.length})
          </div>
          <div className="space-y-2">
            {matchedProjects.slice(0, 6).map((proj) => (
              <button
                key={proj.id}
                onClick={() => onOpenProject(proj)}
                className="w-full flex items-center justify-between p-3 rounded-[15px] bg-white/10 hover:bg-white/20 transition-all text-left"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-xs font-bold text-white truncate">{proj.title}</div>
                  <div className="text-[11px] text-white/60 truncate font-mono mt-0.5">
                    {proj.category} • {proj.year}
                  </div>
                </div>
                <ChevronRight size={16} className="text-white/60 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3. Articles Group */}
      {matchedArticles.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-[11px] font-mono tracking-wider text-white/70 uppercase font-semibold">
            ARTICLES & JOURNAL ({matchedArticles.length})
          </div>
          <div className="space-y-2">
            {matchedArticles.slice(0, 6).map((art) => (
              <button
                key={art.id}
                onClick={() => onOpenArticle(art)}
                className="w-full flex items-center justify-between p-3 rounded-[15px] bg-white/10 hover:bg-white/20 transition-all text-left"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-xs font-bold text-white truncate">{art.title}</div>
                  <div className="text-[11px] text-white/60 truncate font-mono mt-0.5">
                    {art.category} • {art.readTime}
                  </div>
                </div>
                <ChevronRight size={16} className="text-white/60 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Products Group */}
      {matchedProducts.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-white/10">
          <div className="text-[11px] font-mono tracking-wider text-white/70 uppercase font-semibold">
            SHOP ITEMS ({matchedProducts.length})
          </div>
          <div className="space-y-2">
            {matchedProducts.slice(0, 6).map((prod) => (
              <button
                key={prod.id}
                onClick={() => onOpenProduct(prod)}
                className="w-full flex items-center justify-between p-3 rounded-[15px] bg-white/10 hover:bg-white/20 transition-all text-left"
              >
                <div className="min-w-0 pr-3">
                  <div className="text-xs font-bold text-white truncate">{prod.name}</div>
                  <div className="text-[11px] text-white/60 truncate font-mono mt-0.5">
                    {prod.category} • Rp {prod.price.toLocaleString('id-ID')}
                  </div>
                </div>
                <ChevronRight size={16} className="text-white/60 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
