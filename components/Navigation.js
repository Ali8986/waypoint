'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Compass, Menu, Moon, Sun, X } from 'lucide-react';

import { useWaypointStore } from '@/lib/store';
import styles from './Navigation.module.css';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/explore', label: 'Explore' },
  { href: '/trip-planner', label: 'Trip planner' },
  { href: '/budget', label: 'Budget' },
  { href: '/wishlist', label: 'Wishlist' },
  { href: '/trips', label: 'My trips' },
  { href: '/profile', label: 'Profile' },
];

function isActiveRoute(pathname, href) {
  if (href === '/') {
    return pathname === '/';
  }

  if (href === '/explore') {
    return pathname === '/explore' || pathname.startsWith('/destinations/');
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Navigation() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useWaypointStore((state) => state.theme);
  const setTheme = useWaypointStore((state) => state.setTheme);
  const reduceMotion = useReducedMotion();

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const renderLinks = (mobile = false) => navItems.map(({ href, label }) => {
    const active = isActiveRoute(pathname, href);

    return (
      <Link
        key={href}
        href={href}
        className={`${styles.navLink} ${active ? styles.active : ''}`}
        aria-current={active ? 'page' : undefined}
        onClick={() => mobile && setMenuOpen(false)}
      >
        {label}
        {active && !mobile && (
          <motion.span
            className={styles.activeRule}
            layoutId="waypoint-active-rule"
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 440, damping: 36 }}
          />
        )}
      </Link>
    );
  });

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/" className={styles.brand} aria-label="Waypoint home">
          <span className={styles.brandMark}><Compass size={23} strokeWidth={1.45} /></span>
          <span className={styles.brandText}>
            <strong>waypoint</strong>
            <span>TRAVEL, CONSIDERED</span>
          </span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          {renderLinks()}
        </nav>

        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                className={styles.themeIcon}
                initial={reduceMotion ? false : { opacity: 0, rotate: -35, scale: 0.75 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0, rotate: 35, scale: 0.75 }}
                transition={{ duration: 0.18 }}
              >
                {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
              </motion.span>
            </AnimatePresence>
          </button>
          <Link href="/trip-planner" className={styles.planLink}>
            Plan a trip <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav
            id="mobile-navigation"
            className={styles.mobileNav}
            aria-label="Mobile navigation"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {renderLinks(true)}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
