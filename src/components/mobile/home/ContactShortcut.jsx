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
      className="w-full h-full rounded-[18px] bg-white/90 dark:bg-[#151716] border border-black/[0.06] dark:border-white/[0.07] text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0 p-0 cursor-pointer group"
    >
      <HeartHandshake
        size={21}
        strokeWidth={1.7}
        className="m-auto opacity-85 group-hover:opacity-100 transition-opacity"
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
      className="w-full h-full rounded-[18px] bg-white/90 dark:bg-[#151716] border border-black/[0.06] dark:border-white/[0.07] text-[#121312] dark:text-[#EEF1EE] flex items-center justify-center transition-all duration-150 active:scale-[0.93] outline-none focus-visible:ring-2 focus-visible:ring-[#FF2D2D] shadow-[0_1px_2px_rgba(0,0,0,0.04)] shrink-0 p-0 cursor-pointer group"
    >
      <User
        size={21}
        strokeWidth={1.7}
        className="m-auto opacity-85 group-hover:opacity-100 transition-opacity"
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

