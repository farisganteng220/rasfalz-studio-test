import React, { useEffect } from 'react';
import {
  X,
  Clock,
  Share2,
  Cloud,
  Radio,
  FileText,
  Download,
  Copy,
  Check,
  ExternalLink,
  Mail,
  MessageCircle,
  FolderArchive,
  ArrowRight,
} from 'lucide-react';
import { useSidebarStore } from '../../store/useSidebarStore';
import { useWindowStore } from '../../store/useWindowStore';
import { useNavigate } from 'react-router-dom';

export const LocationModals: React.FC = () => {
  const { activeLocationModal, setActiveLocationModal, recentVisits } = useSidebarStore();
  const { openWindow } = useWindowStore();
  const navigate = useNavigate();
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeLocationModal) {
        setActiveLocationModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeLocationModal, setActiveLocationModal]);

  if (!activeLocationModal) return null;

  const handleCopy = (key: string, text: string) => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
      }
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleNavigateApp = (appId: string) => {
    setActiveLocationModal(null);
    openWindow(appId);
    navigate(`/${appId}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Scrim */}
      <div
        onClick={() => setActiveLocationModal(null)}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Modal Window */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-lg bg-white/95 dark:bg-[#1E1E22]/95 backdrop-blur-2xl rounded-[15px] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden z-10 text-neutral-900 dark:text-neutral-100"
      >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5">
              {activeLocationModal === 'recents' && (
                <>
                  <div className="w-8 h-8 rounded-[10px] bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Clock size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">Recent Items</h3>
                    <p className="text-xs text-neutral-500">Quickly jump back to recent pages</p>
                  </div>
                </>
              )}
              {activeLocationModal === 'shared' && (
                <>
                  <div className="w-8 h-8 rounded-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Share2 size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">Shared Files & Links</h3>
                    <p className="text-xs text-neutral-500">Quick access to official links and kit</p>
                  </div>
                </>
              )}
              {activeLocationModal === 'cloud-drive' && (
                <>
                  <div className="w-8 h-8 rounded-[10px] bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                    <Cloud size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">Cloud Drive</h3>
                    <p className="text-xs text-neutral-500">Official assets and portfolio documentation</p>
                  </div>
                </>
              )}
              {activeLocationModal === 'contact-airdrop' && (
                <>
                  <div className="w-8 h-8 rounded-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Radio size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold">Contact & AirDrop</h3>
                    <p className="text-xs text-neutral-500">Instant channels to connect directly</p>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setActiveLocationModal(null)}
              className="p-1.5 rounded-[10px] text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
              aria-label="Close dialog"
            >
              <X size={18} />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
            {/* RECENTS */}
            {activeLocationModal === 'recents' && (
              <div className="space-y-2">
                {recentVisits.map((item, idx) => (
                  <button
                    key={`${item.appId}-${idx}`}
                    onClick={() => handleNavigateApp(item.appId)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-[10px] bg-neutral-200/80 dark:bg-neutral-800 flex items-center justify-center text-neutral-600 dark:text-neutral-300 font-semibold text-xs">
                        {item.appId.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {item.title}
                        </div>
                        <div className="text-xs text-neutral-500">
                          App: /{item.appId}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={16} className="text-neutral-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
              </div>
            )}

            {/* SHARED */}
            {activeLocationModal === 'shared' && (
              <div className="space-y-2.5">
                {[
                  {
                    key: 'cv',
                    title: 'Curriculum Vitae (CV / Resume)',
                    subtitle: 'Updated 2026 Profile & Qualifications',
                    url: 'https://rasfalz.studio/cv.pdf',
                    icon: FileText,
                  },
                  {
                    key: 'brandkit',
                    title: 'Rasfalz Studio Brand Kit',
                    subtitle: 'Logomarks, typography rules, color tokens',
                    url: 'https://rasfalz.studio/brand-kit.zip',
                    icon: FolderArchive,
                  },
                  {
                    key: 'social-portfolio',
                    title: 'Public Portfolio Link',
                    subtitle: 'Direct shareable portfolio URL',
                    url: window.location.origin + '/portfolio',
                    icon: Share2,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.04]"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-9 h-9 rounded-[10px] bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <item.icon size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{item.title}</div>
                        <div className="text-xs text-neutral-500 truncate">{item.subtitle}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopy(item.key, item.url)}
                        className="p-2 rounded-[10px] bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-neutral-700 dark:text-neutral-300 transition-colors"
                        title="Copy link"
                      >
                        {copiedKey === item.key ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* CLOUD DRIVE */}
            {activeLocationModal === 'cloud-drive' && (
              <div className="space-y-2.5">
                {[
                  {
                    id: 'doc-cv',
                    name: 'Rasfalz_CV_2026.pdf',
                    size: '1.4 MB',
                    type: 'PDF Document',
                  },
                  {
                    id: 'doc-brand',
                    name: 'Studio_Identity_Guidelines.pdf',
                    size: '4.8 MB',
                    type: 'PDF Guide',
                  },
                  {
                    id: 'doc-cases',
                    name: 'Selected_Case_Studies.zip',
                    size: '24.2 MB',
                    type: 'Archive File',
                  },
                  {
                    id: 'doc-deck',
                    name: 'Rasfalz_Capabilities_Deck.pdf',
                    size: '8.1 MB',
                    type: 'Presentation',
                  },
                ].map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.04] dark:border-white/[0.04]"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-9 h-9 rounded-[10px] bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                        <FileText size={18} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{file.name}</div>
                        <div className="text-xs text-neutral-500">
                          {file.size} · {file.type}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleCopy(file.id, `https://rasfalz.studio/downloads/${file.name}`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium transition-colors"
                    >
                      <Download size={14} />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* CONTACT / AIRDROP */}
            {activeLocationModal === 'contact-airdrop' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-950 dark:text-emerald-200 text-xs leading-relaxed">
                  AirDrop mode is active. Choose an instant channel below to open a conversation or send an inquiry directly.
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href="https://wa.me/6281234567890"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors shadow-sm"
                  >
                    <MessageCircle size={18} />
                    <div className="text-left">
                      <div>WhatsApp Direct</div>
                      <div className="text-xs text-emerald-200 font-normal">Fast response</div>
                    </div>
                  </a>

                  <a
                    href="mailto:contact@rasfalz.studio"
                    className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors shadow-sm"
                  >
                    <Mail size={18} />
                    <div className="text-left">
                      <div>Email Dispatch</div>
                      <div className="text-xs text-blue-200 font-normal">contact@rasfalz.studio</div>
                    </div>
                  </a>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => handleNavigateApp('profile')}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-medium transition-colors"
                  >
                    <span>View full Profile & Contact Card</span>
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
  );
};
