"use client";
import React, { useState, useRef } from "react";
import { motion, useMotionValue, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { X } from "lucide-react";

export interface iNavItem {
  heading: string;
  href: string;
  subheading?: string;
  imgSrc?: string;
  onClick?: () => void;
}

export interface iNavLinkProps extends iNavItem {
  setIsActive: (isActive: boolean) => void;
  index: number;
}

export interface iCurvedNavbarProps {
  setIsActive: (isActive: boolean) => void;
  navItems: iNavItem[];
  footer?: React.ReactNode;
}

export interface iHeaderProps {
  navItems?: iNavItem[];
  footer?: React.ReactNode;
  isActive?: boolean;
  onToggle?: (active: boolean) => void;
}

const MENU_SLIDE_ANIMATION = {
  initial: { x: "calc(100% + 100px)" },
  enter: { x: "0", transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } },
  exit: {
    x: "calc(100% + 100px)",
    transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] },
  },
};

export const defaultNavItems: iNavItem[] = [
  {
    heading: "Home",
    href: "/",
    subheading: "Kembali ke beranda studio",
    imgSrc: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80",
  },
  {
    heading: "Products",
    href: "/shop#products",
    subheading: "Katalog produk & aset resmi",
    imgSrc: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=600&auto=format&fit=crop&q=80",
  },
  {
    heading: "Stores",
    href: "/shop#online-stores",
    subheading: "SociaBuzz & Payhip resmi",
    imgSrc: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80",
  },
  {
    heading: "Services",
    href: "/shop#commission",
    subheading: "Layanan sprint komisi studio",
    imgSrc: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80",
  },
  {
    heading: "Contact",
    href: "/shop#contact",
    subheading: "Saluran kontak & dispatch",
    imgSrc: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80",
  },
];

export interface SocialLink {
  name: string;
  url: string;
  iconSrc: string;
  fallbackSrc?: string;
  invertDark?: boolean;
}

export const defaultSocials: SocialLink[] = [
  {
    name: "Instagram",
    url: "https://instagram.com/rasfalz.studio",
    iconSrc: "/icons/instagram.svg",
    fallbackSrc: "https://cdn.simpleicons.org/instagram",
  },
  {
    name: "YouTube",
    url: "https://youtube.com/@rasfalz",
    iconSrc: "/icons/youtube.svg",
    fallbackSrc: "https://cdn.simpleicons.org/youtube",
  },
  {
    name: "TikTok",
    url: "https://tiktok.com/@rasfalz",
    iconSrc: "/icons/tiktok.svg",
    fallbackSrc: "https://cdn.simpleicons.org/tiktok",
    invertDark: true,
  },
  {
    name: "GitHub",
    url: "https://github.com/rasfalz",
    iconSrc: "/icons/github.svg",
    fallbackSrc: "https://cdn.simpleicons.org/github",
    invertDark: true,
  },
];

export const CustomFooter: React.FC<{ socials?: SocialLink[] }> = ({
  socials = defaultSocials,
}) => {
  return (
    <div className="flex w-full items-center justify-between px-8 sm:px-12 md:px-20 py-4 sm:py-5 border-t border-black/10 dark:border-white/10 select-none">
      {socials.map((social) => (
        <a
          key={social.name}
          href={social.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.name}
          title={social.name}
          className="p-2 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-200 group flex items-center justify-center cursor-pointer"
        >
          <img
            src={social.iconSrc}
            alt={social.name}
            onError={(e) => {
              if (social.fallbackSrc && e.currentTarget.src !== social.fallbackSrc) {
                e.currentTarget.src = social.fallbackSrc;
              }
            }}
            className={`w-5 h-5 sm:w-6 sm:h-6 object-contain transition-transform duration-200 group-hover:scale-110 ${
              social.invertDark ? "dark:invert" : ""
            }`}
            loading="lazy"
          />
        </a>
      ))}
    </div>
  );
};

export const NavLink: React.FC<iNavLinkProps> = ({
  heading,
  href,
  setIsActive,
  onClick,
  index,
}) => {
  const ref = useRef<HTMLAnchorElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouseMove = (
    e: React.MouseEvent<HTMLAnchorElement, MouseEvent>,
  ) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
  };

  const handleClick = () => {
    onClick?.();
    setIsActive(false);
  };

  const isExternalLink = href.startsWith('http');
  const linkProps = isExternalLink
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <motion.div
      onClick={handleClick}
      initial="initial"
      whileHover="whileHover"
      className="group relative flex items-center justify-between border-b border-black/15 dark:border-white/10 py-3.5 sm:py-5 transition-colors duration-500 uppercase cursor-pointer"
      {...linkProps}
    >
      <Link ref={ref} onMouseMove={handleMouseMove} href={href} className="w-full no-underline">
        <div className="relative flex items-baseline">
          <span className="text-neutral-400 dark:text-neutral-500 transition-colors duration-500 text-2xl sm:text-3xl font-mono mr-3">
            0{index}.
          </span>
          <div className="flex flex-row gap-2">
            <motion.span
              variants={{
                initial: { x: 0 },
                whileHover: { x: -8 },
              }}
              transition={{
                type: "spring",
                staggerChildren: 0.04,
                delayChildren: 0.1,
              }}
              className="relative z-10 block text-2xl sm:text-3xl font-light text-neutral-900 dark:text-white transition-colors duration-300 font-sans tracking-tight group-hover:text-[#E8212B]"
            >
              {heading.split("").map((letter, i) => {
                return (
                  <motion.span
                    key={i}
                    variants={{
                      initial: { x: 0 },
                      whileHover: { x: 8 },
                    }}
                    transition={{ type: "spring" }}
                    className="inline-block"
                  >
                    {letter === " " ? "\u00A0" : letter}
                  </motion.span>
                );
              })}
            </motion.span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export const Curve: React.FC = () => {
  const windowHeight = typeof window !== 'undefined' ? window.innerHeight : 800;
  const initialPath = `M100 0 L200 0 L200 ${windowHeight} L100 ${windowHeight} Q-100 ${windowHeight / 2} 100 0`;
  const targetPath = `M100 0 L200 0 L200 ${windowHeight} L100 ${windowHeight} Q100 ${windowHeight / 2} 100 0`;

  const curve = {
    initial: { d: initialPath },
    enter: {
      d: targetPath,
      transition: { duration: 1, ease: [0.76, 0, 0.24, 1] },
    },
    exit: {
      d: initialPath,
      transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] },
    },
  };

  return (
    <svg
      className="absolute top-0 -left-[99px] w-[100px] stroke-none h-full pointer-events-none fill-white dark:fill-[#0A0A0C]"
    >
      <motion.path
        variants={curve as any}
        initial="initial"
        animate="enter"
        exit="exit"
      />
    </svg>
  );
};

export const CurvedNavbar: React.FC<
  iCurvedNavbarProps & { footer?: React.ReactNode }
> = ({ setIsActive, navItems, footer = <CustomFooter /> }) => {
  return (
    <>
      {/* Backdrop overlay to close menu on tap outside */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={() => setIsActive(false)}
        className="app-viewport z-40 bg-black/60 backdrop-blur-sm"
      />

      <motion.div
        variants={MENU_SLIDE_ANIMATION as any}
        initial="initial"
        animate="enter"
        exit="exit"
        className="w-full max-w-sm sm:max-w-md z-50 bg-white dark:bg-[#0A0A0C] text-neutral-900 dark:text-white shadow-2xl pt-[max(env(safe-area-inset-top,0px),0px)] pb-[max(env(safe-area-inset-bottom,0px),0px)]"
        style={{ position: 'fixed', right: 0, top: 'var(--app-vtop, 0px)', height: 'var(--app-vh, 100dvh)' }}
      >
        <div className="h-full pt-8 pb-4 flex flex-col justify-between">
          <div className="flex flex-col gap-2 mt-0 px-6 sm:px-10">
            <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400 border-b border-black/10 dark:border-white/10 uppercase text-xs font-mono pb-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8212B] animate-pulse" />
                <span>STUDIO NAVIGATION</span>
              </div>
              <button
                type="button"
                onClick={() => setIsActive(false)}
                className="w-7 h-7 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-neutral-700 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Tutup menu"
              >
                <X size={14} />
              </button>
            </div>
            <section className="bg-transparent mt-0 overflow-y-auto max-h-[calc(100dvh-180px)] scrollbar-none">
              <div className="mx-auto w-full">
                {navItems.map((item, index) => {
                  return (
                    <NavLink
                      key={`${item.href}-${index}`}
                      {...item}
                      setIsActive={setIsActive}
                      index={index + 1}
                    />
                  );
                })}
              </div>
            </section>
          </div>
          {footer}
        </div>
        <Curve />
      </motion.div>
    </>
  );
};

export const Header: React.FC<iHeaderProps> = ({
  navItems = defaultNavItems,
  footer = <CustomFooter />,
  isActive: controlledIsActive,
  onToggle,
}) => {
  const [internalActive, setInternalActive] = useState(false);
  const isActive = controlledIsActive !== undefined ? controlledIsActive : internalActive;

  const handleClick = () => {
    const nextState = !isActive;
    if (onToggle) {
      onToggle(nextState);
    } else {
      setInternalActive(nextState);
    }
  };

  const handleClose = () => {
    if (onToggle) {
      onToggle(false);
    } else {
      setInternalActive(false);
    }
  };

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={handleClick}
          aria-label={isActive ? "Close menu" : "Open navigation menu"}
          className="fixed right-3 top-3 z-50 w-11 h-11 rounded-full flex items-center justify-center cursor-pointer bg-white/90 dark:bg-black/90 backdrop-blur-md border border-black/10 dark:border-white/10 shadow-md transition-transform active:scale-95"
        >
          <div className="relative w-5 h-4 flex flex-col justify-between items-center">
            <span
              className={`block h-0.5 w-5 bg-neutral-900 dark:bg-white transition-transform duration-300 ${isActive ? "rotate-45 translate-y-1.5" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-neutral-900 dark:bg-white transition-opacity duration-300 ${isActive ? "opacity-0" : ""}`}
            />
            <span
              className={`block h-0.5 w-5 bg-neutral-900 dark:bg-white transition-transform duration-300 ${isActive ? "-rotate-45 -translate-y-2" : ""}`}
            />
          </div>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isActive && (
          <CurvedNavbar
            setIsActive={handleClose}
            navItems={navItems}
            footer={footer}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
