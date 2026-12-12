import React from 'react';
import { HeartHandshake, User, Mail } from 'lucide-react';
import { useTranslation } from '../../../i18n';

/**
 * ContactShortcut & Subcomponents (1x1 widgets for smartphone homepage)
 * (a) DonationShortcut: Ikon bulat DONATION (Dukungan / Donasi)
 * (b) ProfileShortcut: Ikon bulat/rounded PROFIL US (Contact Us)
 */
export const DonationShortcut = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const handleDonation = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) onOpenApp('donation', '/donation');
  };

  return (
    <button
      type="button"
      onClick={handleDonation}
      aria-label={t('apps.donation.name')}
      title={t('apps.donation.name')}
      className="w-full h-full rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-sm hover:border-black/15 dark:hover:border-white/10 shrink-0 p-0 cursor-pointer group"
    >
      <HeartHandshake
        size={22}
        strokeWidth={1.8}
        className="text-[#121312] dark:text-[#EEF1EE] group-hover:text-[#E8212B] dark:group-hover:text-[#FF2D2D] transition-colors m-auto"
      />
    </button>
  );
};

// Alias for backward compatibility
export const MailShortcut = DonationShortcut;

export const ProfileShortcut = ({ onOpenApp }) => {
  const { t } = useTranslation();
  const handleProfile = (e) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(8); } catch (_) {}
    }
    if (onOpenApp) onOpenApp('profile', '/profile');
  };

  return (
    <button
      type="button"
      onClick={handleProfile}
      aria-label={t('apps.profile.name')}
      title={t('apps.profile.name')}
      className="w-full h-full rounded-[15px] min-[390px]:rounded-[15px] bg-white dark:bg-[#1A1C1B] border border-black/[0.08] dark:border-white/[0.08] backdrop-blur-xl text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-sm hover:border-black/15 dark:hover:border-white/10 shrink-0 p-0 cursor-pointer group"
    >
      <User
        size={22}
        strokeWidth={1.8}
        className="text-[#121312] dark:text-[#EEF1EE] group-hover:text-[#E8212B] dark:group-hover:text-[#FF2D2D] transition-colors m-auto"
      />
    </button>
  );
};

export const ContactShortcut = ({ onOpenApp }) => {
  return (
    <div className="w-full h-full flex items-center justify-between gap-3">
      <DonationShortcut onOpenApp={onOpenApp} />
      <ProfileShortcut onOpenApp={onOpenApp} />
    </div>
  );
};

export default ContactShortcut;

