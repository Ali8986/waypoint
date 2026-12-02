'use client';

import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';

import styles from './SiteFooter.module.css';

export function NewsletterForm() {
  const [validated, setValidated] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setValidated(true);
  };

  return (
    <form className={styles.newsletterForm} onSubmit={handleSubmit}>
      <label htmlFor="newsletter-email">Your email address</label>
      <div className={styles.newsletterField}>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          onChange={() => setValidated(false)}
        />
        <button type="submit" aria-label="Validate email for the newsletter">
          {validated ? <Check size={18} /> : <ArrowRight size={18} />}
        </button>
      </div>
      <p className={styles.newsletterStatus} aria-live="polite" role="status">
        {validated
          ? 'Your email is valid. This demo does not send or save subscription requests.'
          : 'Occasional notes for wherever you are dreaming of next.'}
      </p>
    </form>
  );
}
