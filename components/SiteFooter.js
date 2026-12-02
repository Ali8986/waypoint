import Link from 'next/link';
import { ArrowUpRight, Compass } from 'lucide-react';

import { NewsletterForm } from '@/components/NewsletterForm';
import { destinations } from '@/lib/data';
import styles from './SiteFooter.module.css';

const socialLinks = [
  {
    href: 'https://www.instagram.com/explore/tags/travel/',
    label: 'Travel inspiration on Instagram',
    name: 'Instagram',
  },
  {
    href: 'https://www.pinterest.com/search/pins/?q=travel%20inspiration',
    label: 'Travel inspiration on Pinterest',
    name: 'Pinterest',
  },
  {
    href: 'https://www.youtube.com/results?search_query=travel+inspiration',
    label: 'Travel inspiration on YouTube',
    name: 'YouTube',
  },
];

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerTop}>
          <div className={styles.brandColumn} id="footer-about">
            <Link href="/" className={styles.brand} aria-label="Waypoint home">
              <span className={styles.brandMark}><Compass size={22} strokeWidth={1.45} /></span>
              <span className={styles.brandName}>waypoint</span>
            </Link>
            <p>
              A more considered way to discover the world, shape your journey,
              and make room for the moments that matter.
            </p>
            <div className={styles.socialLinks} aria-label="Travel inspiration">
              {socialLinks.map((social) => (
                <a
                  href={social.href}
                  key={social.name}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                >
                  {social.name}<ArrowUpRight size={13} />
                </a>
              ))}
            </div>
          </div>

          <nav className={styles.footerNav} aria-label="Explore">
            <h2>Explore</h2>
            <Link href="/explore">All destinations</Link>
            {destinations.slice(0, 4).map((destination) => (
              <Link href={`/destinations/${destination.slug}`} key={destination.slug}>
                {destination.name}
              </Link>
            ))}
          </nav>

          <nav className={styles.footerNav} aria-label="Trip planning">
            <h2>Plan a journey</h2>
            <Link href="/trip-planner">Trip planner</Link>
            <Link href="/trips">My trips</Link>
            <Link href="/budget">Travel budget</Link>
          </nav>

          <nav className={styles.footerNav} aria-label="About and useful links">
            <h2>Waypoint</h2>
            <a href="#footer-about">About us</a>
            <Link href="/wishlist">Your wishlist</Link>
            <Link href="/profile">Traveler profile</Link>
            <Link href="/explore">How it works</Link>
          </nav>

          <div className={styles.newsletter}>
            <p className={styles.newsletterKicker}>THE WAYPOINT LETTER</p>
            <h2>A little inspiration, now and then.</h2>
            <NewsletterForm />
          </div>
        </div>

        <div className={styles.footerBottom}>
          <Link href="/" className={styles.footerHome}>Waypoint <span>·</span> Travel, considered</Link>
          <p>© {new Date().getFullYear()} Waypoint. Find your somewhere.</p>
          <a href="#top" className={styles.backToTop}>Back to top <ArrowUpRight size={14} /></a>
        </div>
      </div>
    </footer>
  );
}
