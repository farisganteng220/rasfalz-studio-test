import React, { useState, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import {
  RotateCcw,
  Eye,
  Sliders,
  Type,
  Activity,
  Play,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSidebarStore } from '../store/useSidebarStore';
import { useDeviceStore } from '../store/useDeviceStore';
import { AppShell } from '../components/shell/AppShell';
import { Switch } from '../components/ui/Switch';
import { useTranslation } from '../i18n';

/* Shared surfaces: one quiet panel per section, rows split by hairlines */
const PANEL =
  'rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.02] overflow-hidden divide-y divide-black/[0.06] dark:divide-white/[0.06]';

const ROW = 'flex items-center justify-between gap-4 px-4 sm:px-5 py-4';

const BLOCK = 'px-4 sm:px-5 py-4 space-y-3';

const ROW_TITLE =
  'font-sans text-sm font-medium text-neutral-900 dark:text-neutral-100';

const ROW_DESC =
  'font-sans text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed';

const FIELD_LABEL =
  'font-mono text-[10px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500';

const SEGMENT_GROUP =
  'grid gap-1 p-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04]';

const SEGMENT_ACTIVE =
  'bg-neutral-900 text-white dark:bg-white dark:text-black font-semibold';

const SEGMENT_IDLE =
  'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white';

interface SectionProps {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  children: React.ReactNode;
}

const SettingsSection: React.FC<SectionProps> = ({ icon: Icon, title, children }) => (
  <section className="space-y-3 animate-fadeIn">
    <div className="flex items-center gap-2 px-1">
      <Icon size={14} className="text-neutral-400 dark:text-neutral-500" />
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
        {title}
      </h2>
    </div>
    <div className={PANEL}>{children}</div>
  </section>
);

interface SwitchRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
  id: string;
  onInteract: () => void;
}

const SwitchRow: React.FC<SwitchRowProps> = ({
  title,
  description,
  checked,
  onChange,
  id,
  onInteract,
}) => (
  <div className={ROW}>
    <div className="space-y-0.5 flex-1 min-w-0">
      <p className={ROW_TITLE}>{title}</p>
      <p className={ROW_DESC}>{description}</p>
    </div>
    <Switch
      checked={checked}
      onChange={(val) => {
        onInteract();
        onChange(val);
      }}
      label={title}
      id={id}
    />
  </div>
);

export const AccessibilityApp: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const {
    highContrast,
    setHighContrast,
    grayscale = false,
    setGrayscale,
    textScale = '100%',
    setTextScale,
    reduceMotion,
    setReduceMotion,
    dyslexiaFont,
    setDyslexiaFont,
    enhancedFocusRing = false,
    setEnhancedFocusRing,
    theme,
    setTheme,
    resetDefaults,
  } = useSettingsStore();

  const { activeContextualItem } = useSidebarStore();
  const { playHapticClick } = useDeviceStore();

  const [motionSandboxActive, setMotionSandboxActive] = useState(false);

  // Active section sync with sidebar & hash
  const activeSection = useMemo(() => {
    const raw = activeContextualItem['accessibility'] || '';
    const hash = location.hash.replace('#', '').toLowerCase();

    if (hash === 'vision' || raw === 'a11y-vision') return 'vision';
    if (hash === 'motion' || raw === 'a11y-motion') return 'motion';
    if (hash === 'reading' || raw === 'a11y-reading') return 'reading';
    if (hash === 'system' || raw === 'a11y-system') return 'system';
    return 'all';
  }, [activeContextualItem, location.hash]);

  const handleReset = () => {
    playHapticClick();
    resetDefaults();
  };

  const handleTestVoice = () => {
    playHapticClick();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        t('accessibility_app.voice_utterance_text')
      );
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const textScales = useMemo<Array<{ id: '100%' | '115%' | '130%'; label: string; desc: string }>>(() => [
    { id: '100%', label: t('accessibility_app.scale_100_label'), desc: t('accessibility_app.scale_100_desc') },
    { id: '115%', label: t('accessibility_app.scale_115_label'), desc: t('accessibility_app.scale_115_desc') },
    { id: '130%', label: t('accessibility_app.scale_130_label'), desc: t('accessibility_app.scale_130_desc') },
  ], [t]);

  const sectionEyebrow =
    activeSection === 'vision'
      ? 'SYSTEM PREFERENCES // VISION & CONTRAST'
      : activeSection === 'motion'
      ? 'SYSTEM PREFERENCES // MOTION & KINETICS'
      : activeSection === 'reading'
      ? 'SYSTEM PREFERENCES // READING & FOCUS'
      : activeSection === 'system'
      ? 'SYSTEM PREFERENCES // SYSTEM & AUDIO'
      : t('accessibility_app.engine_eyebrow');

  const sectionTitle =
    activeSection === 'vision'
      ? t('accessibility_app.mod_vision_title')
      : activeSection === 'motion'
      ? t('accessibility_app.mod_motion_title')
      : activeSection === 'reading'
      ? t('accessibility_app.mod_reading_title')
      : activeSection === 'system'
      ? t('accessibility_app.mod_system_title')
      : t('accessibility_app.system_a11y_title');

  return (
    <AppShell appId="accessibility">
      <div className="w-full flex-1 min-h-full flex flex-col bg-transparent text-neutral-900 dark:text-[#EDEDED] select-text overflow-y-auto">
        <main className="w-full max-w-2xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8 pb-32">

          {/* HEADER */}
          <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B]" />
                <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                  {sectionEyebrow}
                </span>
              </div>
              <div className="space-y-1.5">
                <h1 className="font-sans text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-[#EDEDED]">
                  {sectionTitle}
                </h1>
                <p className="font-sans text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-lg">
                  {t('accessibility_app.system_a11y_desc')}
                </p>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="px-3.5 py-2 rounded-full bg-black/[0.04] hover:bg-black/[0.07] dark:bg-white/[0.05] dark:hover:bg-white/[0.09] text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white font-mono text-[11px] font-medium uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0 self-start"
              title={t('accessibility_app.reset_title_hint')}
            >
              <RotateCcw size={13} />
              <span>{t('accessibility_app.reset_to_default')}</span>
            </button>
          </header>

          {/* MODUL 1: VISION & CONTRAST */}
          {(activeSection === 'all' || activeSection === 'vision') && (
            <SettingsSection icon={Eye} title={t('accessibility_app.mod_vision_title')}>
              <SwitchRow
                title={t('accessibility_app.high_contrast_title')}
                description={t('accessibility_app.high_contrast_detail')}
                checked={highContrast}
                onChange={setHighContrast}
                id="switch-high-contrast"
                onInteract={playHapticClick}
              />

              <SwitchRow
                title={t('accessibility_app.grayscale_title')}
                description={t('accessibility_app.grayscale_detail')}
                checked={grayscale}
                onChange={setGrayscale}
                id="switch-grayscale"
                onInteract={playHapticClick}
              />

              {/* Text scaler */}
              <div className={BLOCK}>
                <div className="space-y-0.5">
                  <p className={ROW_TITLE}>{t('accessibility_app.text_scaler_title')}</p>
                  <p className={ROW_DESC}>{t('accessibility_app.text_scaler_detail')}</p>
                </div>
                <div className={`${SEGMENT_GROUP} grid-cols-3`}>
                  {textScales.map((scale) => {
                    const isSelected = textScale === scale.id;
                    return (
                      <button
                        key={scale.id}
                        onClick={() => {
                          playHapticClick();
                          setTextScale(scale.id);
                        }}
                        className={`py-2 px-2 rounded-md font-mono text-xs flex flex-col items-center justify-center gap-0.5 transition-colors ${
                          isSelected ? SEGMENT_ACTIVE : SEGMENT_IDLE
                        }`}
                      >
                        <span className="truncate">{scale.label}</span>
                        <span className="text-[10px] opacity-70 hidden sm:block">
                          {scale.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </SettingsSection>
          )}

          {/* MODUL 2: MOTION & KINETICS */}
          {(activeSection === 'all' || activeSection === 'motion') && (
            <SettingsSection icon={Activity} title={t('accessibility_app.mod_motion_title')}>
              <SwitchRow
                title={t('accessibility_app.reduce_motion_title')}
                description={t('accessibility_app.reduce_motion_detail')}
                checked={reduceMotion}
                onChange={setReduceMotion}
                id="switch-reduce-motion"
                onInteract={playHapticClick}
              />

              {/* Motion sandbox */}
              <div className={BLOCK}>
                <p className={FIELD_LABEL}>{t('accessibility_app.spring_sandbox_title')}</p>
                <div className="flex items-center justify-between gap-4">
                  <span className="font-sans text-xs text-neutral-500 dark:text-neutral-400">
                    {t('accessibility_app.motion_status_label', {
                      status: reduceMotion
                        ? t('accessibility_app.motion_status_instant')
                        : t('accessibility_app.motion_status_fluid'),
                    })}
                  </span>
                  <button
                    onClick={() => {
                      playHapticClick();
                      setMotionSandboxActive(!motionSandboxActive);
                    }}
                    className={`px-4 py-2 rounded-full font-mono text-[11px] font-medium uppercase tracking-wider transition-colors ${
                      motionSandboxActive
                        ? 'bg-[#E8212B] text-white'
                        : 'bg-neutral-900 text-white dark:bg-white dark:text-black'
                    }`}
                  >
                    {motionSandboxActive ? t('accessibility_app.sandbox_pressed') : t('accessibility_app.sandbox_test')}
                  </button>
                </div>
              </div>
            </SettingsSection>
          )}

          {/* MODUL 3: READING & FOCUS */}
          {(activeSection === 'all' || activeSection === 'reading') && (
            <SettingsSection icon={Type} title={t('accessibility_app.mod_reading_title')}>
              <SwitchRow
                title={t('accessibility_app.dyslexia_title')}
                description={t('accessibility_app.dyslexia_detail')}
                checked={dyslexiaFont}
                onChange={setDyslexiaFont}
                id="switch-dyslexia-font"
                onInteract={playHapticClick}
              />

              <SwitchRow
                title={t('accessibility_app.focus_ring_title')}
                description={t('accessibility_app.focus_ring_detail')}
                checked={enhancedFocusRing}
                onChange={setEnhancedFocusRing}
                id="switch-focus-ring"
                onInteract={playHapticClick}
              />

              {/* Typographic sample */}
              <div className={BLOCK}>
                <p className={FIELD_LABEL}>{t('accessibility_app.sample_box_label')}</p>
                <div className="rounded-lg bg-black/[0.03] dark:bg-white/[0.04] px-4 py-3 font-sans text-xs sm:text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                  {t('accessibility_app.sample_box_text')}
                </div>
              </div>
            </SettingsSection>
          )}

          {/* MODUL 4: SYSTEM & AUDIO */}
          {(activeSection === 'all' || activeSection === 'system') && (
            <SettingsSection icon={Sliders} title={t('accessibility_app.mod_system_title')}>
              {/* Theme mode */}
              <div className={BLOCK}>
                <div className="space-y-0.5">
                  <p className={ROW_TITLE}>{t('accessibility_app.theme_ui_title')}</p>
                  <p className={ROW_DESC}>{t('accessibility_app.theme_ui_detail')}</p>
                </div>
                <div className={`${SEGMENT_GROUP} grid-cols-3`}>
                  {(['dark', 'light', 'auto'] as const).map((mode) => {
                    const modeLabel =
                      mode === 'dark'
                        ? t('accessibility_app.theme_dark')
                        : mode === 'light'
                        ? t('accessibility_app.theme_light')
                        : t('accessibility_app.theme_auto');

                    return (
                      <button
                        key={mode}
                        onClick={() => {
                          playHapticClick();
                          setTheme(mode);
                        }}
                        className={`py-2 px-3 rounded-md font-mono text-xs uppercase flex items-center justify-center gap-2 transition-colors ${
                          theme === mode ? SEGMENT_ACTIVE : SEGMENT_IDLE
                        }`}
                      >
                        {mode === 'dark' && <Moon size={14} />}
                        {mode === 'light' && <Sun size={14} />}
                        {mode === 'auto' && <Laptop size={14} />}
                        <span>{modeLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Voice synthesis test */}
              <div className="px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <p className={ROW_TITLE}>{t('accessibility_app.voice_synth_title')}</p>
                  <p className={ROW_DESC}>{t('accessibility_app.voice_synth_detail')}</p>
                </div>
                <button
                  onClick={handleTestVoice}
                  className="px-4 py-2 rounded-full bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200 font-mono text-[11px] font-medium uppercase tracking-wider flex items-center gap-2 transition-colors shrink-0 self-start sm:self-auto"
                >
                  <Play size={13} fill="currentColor" />
                  <span>{t('accessibility_app.play_audio_btn')}</span>
                </button>
              </div>
            </SettingsSection>
          )}
        </main>
      </div>
    </AppShell>
  );
};

export default AccessibilityApp;
