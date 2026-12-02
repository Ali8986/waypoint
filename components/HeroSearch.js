'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, MapPin, Search } from 'lucide-react';

import { destinations } from '@/lib/data';
import styles from './HeroSearch.module.css';

export function HeroSearch() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSubmit = (event) => {
    event.preventDefault();
    const searchTerm = query.trim().toLowerCase();
    const destination = searchTerm
      ? destinations.find((item) =>
        `${item.name} ${item.city} ${item.country}`.toLowerCase().includes(searchTerm),
      )
      : null;

    router.push(destination ? `/destinations/${destination.slug}` : '/explore');
  };

  return (
    <form
      className={styles.search}
      onSubmit={handleSubmit}
      data-hero-search
      role="search"
    >
      <MapPin className={styles.pin} size={19} strokeWidth={1.6} aria-hidden="true" />
      <label className={styles.searchField}>
        <span>WHERE TO?</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="A place, a feeling, a little escape"
          aria-label="Search destinations"
        />
      </label>
      <button type="submit" className={styles.submit} aria-label="Search destinations">
        <span>Find a place</span>
        <ArrowRight size={17} />
        <Search className={styles.mobileSearchIcon} size={17} />
      </button>
    </form>
  );
}
