'use client';

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Search, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { DestinationCard } from '@/components/DestinationCard';
import { destinations } from '@/lib/data';
import { exploreCategories, filterAndSortDestinations } from '@/lib/explore';
import styles from '@/app/explore/page.module.css';

const pageSize = 4;
const initialFilters = {
  query: '',
  category: 'all',
  style: 'all',
  season: 'all',
  budget: 'all',
  sort: 'featured',
};

const stylesList = ['all', 'Cultural', 'Wellness', 'Foodie', 'Adventure', 'Romantic'];
const seasons = ['all', 'Spring', 'Summer', 'Autumn', 'Late spring', 'Dry season'];

gsap.registerPlugin(ScrollTrigger);

function SelectField({ id, label, value, options, onChange }) {
  return (
    <label className={styles.selectField} htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={value} onChange={(event) => onChange(event.currentTarget.value)}>
        {options.map((option) => (
          <option value={option.value} key={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

export function ExploreDiscovery() {
  const rootRef = useRef(null);
  const destinationCardsRef = useRef([]);
  const resultsTriggerRef = useRef(null);
  const animateCardsRef = useRef(null);
  const cardTweenRef = useRef(null);
  const resultsPassedRef = useRef(false);
  const refreshingResultsRef = useRef(false);
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);

  const matchingDestinations = useMemo(
    () => filterAndSortDestinations(destinations, filters),
    [filters],
  );
  const pageCount = Math.max(1, Math.ceil(matchingDestinations.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleDestinations = useMemo(
    () => matchingDestinations.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [matchingDestinations, currentPage],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-explore-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.5 })
          .from('[data-explore-title]', { autoAlpha: 0, y: 22, duration: 0.7 }, '-=0.25')
          .from('[data-explore-copy], [data-explore-search]', {
            autoAlpha: 0,
            y: 14,
            duration: 0.55,
            stagger: 0.1,
          }, '-=0.3')
          .fromTo('[data-explore-feature]', {
            clipPath: 'inset(0 0 0 100%)',
          }, {
            clipPath: 'inset(0 0 0 0)',
            duration: 0.95,
            ease: 'power3.inOut',
            clearProps: 'clipPath',
          }, 0.05);

        gsap.from('[data-explore-toolbar]', {
          autoAlpha: 0,
          y: 18,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '[data-explore-toolbar]',
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        });
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const results = root?.querySelector('#destination-results');
    if (!root || !results) return undefined;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = Array.from(root.querySelectorAll('[data-destination-card]'));
      destinationCardsRef.current = cards;
      if (cards.length) gsap.set(cards, { autoAlpha: 0, y: 20 });

      const context = gsap.context(() => {
        const animateCards = (cards, visible) => {
          if (!cards.length) return;

          cardTweenRef.current?.kill();
          cardTweenRef.current = gsap.to(cards, {
            autoAlpha: visible ? 1 : 0,
            y: visible ? 0 : 20,
            duration: 0.58,
            stagger: 0.08,
            ease: visible ? 'power2.out' : 'power2.in',
            ...(visible && { clearProps: 'opacity,visibility,transform' }),
          });
        };

        resultsTriggerRef.current = ScrollTrigger.create({
          trigger: results,
          start: () => {
            const grid = results.querySelector('[data-explore-results]');
            const target = grid || results;
            return target.getBoundingClientRect().top
              + window.scrollY
              - window.innerHeight * 0.86;
          },
          end: 'bottom top',
          onEnter: () => {
            resultsPassedRef.current = true;
            if (!refreshingResultsRef.current) {
              animateCards(destinationCardsRef.current, true);
            }
          },
          onLeaveBack: () => {
            resultsPassedRef.current = false;
            if (!refreshingResultsRef.current) {
              animateCards(destinationCardsRef.current, false);
            }
          },
        });

        animateCardsRef.current = animateCards;
        const grid = results.querySelector('[data-explore-results]');
        if (
          grid
          && grid.getBoundingClientRect().top < window.innerHeight * 0.86
          && !resultsPassedRef.current
        ) {
          resultsPassedRef.current = true;
          animateCards(cards, true);
        }
      }, root);

      return () => {
        cardTweenRef.current?.kill();
        cardTweenRef.current = null;
        if (destinationCardsRef.current.length) {
          gsap.set(destinationCardsRef.current, {
            clearProps: 'opacity,visibility,transform',
          });
        }
        resultsTriggerRef.current = null;
        animateCardsRef.current = null;
        resultsPassedRef.current = false;
        refreshingResultsRef.current = false;
        context.revert();
      };
    });

    return () => media.revert();
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cards = Array.from(root.querySelectorAll('[data-destination-card]'));
    const previousCards = destinationCardsRef.current;
    const changed = cards.length !== previousCards.length
      || cards.some((card, index) => card !== previousCards[index]);

    if (!changed) return;

    const removedCards = previousCards.filter((card) => !cards.includes(card));
    cardTweenRef.current?.kill();
    cardTweenRef.current = null;
    if (removedCards.length) gsap.killTweensOf(removedCards);
    destinationCardsRef.current = cards;

    const animateCards = animateCardsRef.current;
    if (animateCards && cards.length) gsap.set(cards, { autoAlpha: 0, y: 20 });

    const trigger = resultsTriggerRef.current;
    refreshingResultsRef.current = true;
    trigger?.refresh();
    refreshingResultsRef.current = false;

    const grid = root.querySelector('[data-explore-results]');
    resultsPassedRef.current = Boolean(
      grid && grid.getBoundingClientRect().top < window.innerHeight * 0.86,
    );
    if (resultsPassedRef.current && animateCards && cards.length) {
      animateCards(cards, true);
    }
  }, [visibleDestinations]);

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setPage(1);
  };

  const activeFilters = [
    filters.query && { key: 'query', label: `Search: ${filters.query}` },
    filters.category !== 'all' && {
      key: 'category',
      label: exploreCategories.find((category) => category.id === filters.category)?.label,
    },
    filters.style !== 'all' && { key: 'style', label: filters.style },
    filters.season !== 'all' && { key: 'season', label: filters.season },
    filters.budget !== 'all' && {
      key: 'budget',
      label: {
        'under-125': 'Under $125 / day',
        '125-175': '$125–175 / day',
        'over-175': 'Over $175 / day',
      }[filters.budget],
    },
  ].filter(Boolean);

  return (
    <div className={styles.explore} ref={rootRef}>
      <section className={styles.intro} aria-labelledby="explore-title">
        <div className={styles.introCopy}>
          <p className={styles.eyebrow} data-explore-eyebrow>
            <span /> AN OPEN INVITATION
          </p>
          <h1 id="explore-title" className={styles.title} data-explore-title>
            The world,<br /><em>your way.</em>
          </h1>
          <p className={styles.introText} data-explore-copy>
            Find a place that speaks to you. Search by feeling, season, or the
            kind of journey you want to remember.
          </p>

          <form
            className={styles.search}
            role="search"
            data-explore-search
            onSubmit={(event) => event.preventDefault()}
          >
            <Search size={18} aria-hidden="true" />
            <label className={styles.visuallyHidden} htmlFor="destination-search">
              Search destinations
            </label>
            <input
              id="destination-search"
              type="search"
              placeholder="A city, a country, a feeling..."
              value={filters.query}
              onChange={(event) => updateFilter('query', event.currentTarget.value)}
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => updateFilter('query', '')}
                aria-label="Clear destination search"
              >
                <X size={17} />
              </button>
            )}
          </form>

          <a className={styles.exploreCue} href="#destination-results">
            Browse the collection <ArrowDown size={14} />
          </a>
        </div>

        <Link
          href="/destinations/kyoto"
          className={styles.feature}
          aria-label="Explore Kyoto, Japan"
          data-explore-feature
        >
          <Image
            src={destinations[0].image}
            alt="Traditional Kyoto streets at dusk"
            fill
            loading="eager"
            sizes="(max-width: 800px) 100vw, 55vw"
            className={styles.featureImage}
          />
          <span className={styles.featureShade} />
          <span className={styles.featureTopline}>A PLACE TO BEGIN <span>01 / 06</span></span>
          <span className={styles.featureCopy}>
            <span><MapPin size={14} /> Kyoto, Japan</span>
            <strong>Where old worlds<br />feel close at hand.</strong>
          </span>
          <span className={styles.featureArrow}><ArrowUpRight size={18} /></span>
        </Link>
      </section>

      <section className={styles.discovery} aria-labelledby="discovery-title">
        <div className={styles.sectionHeading} data-explore-toolbar>
          <div>
            <p className={styles.kicker}>A world of ways to wander</p>
            <h2 id="discovery-title">What are you <em>drawn to?</em></h2>
          </div>
          <p>Choose a direction, then make it your own.</p>
        </div>

        <div className={styles.categoryList} role="group" aria-label="Filter by destination category">
          <button
            type="button"
            className={`${styles.categoryButton} ${filters.category === 'all' ? styles.categoryActive : ''}`}
            onClick={() => updateFilter('category', 'all')}
            aria-pressed={filters.category === 'all'}
          >
            All places
          </button>
          {exploreCategories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={`${styles.categoryButton} ${filters.category === category.id ? styles.categoryActive : ''}`}
              onClick={() => updateFilter('category', category.id)}
              aria-pressed={filters.category === category.id}
            >
              {category.label}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.resultsSection} id="destination-results" aria-labelledby="results-title">
        <div className={styles.resultsHeading}>
          <div>
            <p className={styles.kicker}>The considered collection</p>
            <h2 id="results-title">Places to <em>go.</em></h2>
          </div>
          <p className={styles.resultCount} aria-live="polite">
            <strong>{matchingDestinations.length}</strong>
            {matchingDestinations.length === 1 ? ' destination' : ' destinations'}
          </p>
        </div>

        <div className={styles.filterPanel} data-explore-toolbar>
          <SelectField
            id="travel-style"
            label="Travel style"
            value={filters.style}
            onChange={(value) => updateFilter('style', value)}
            options={stylesList.map((value) => ({ value: value === 'all' ? 'all' : value, label: value === 'all' ? 'Every style' : value }))}
          />
          <SelectField
            id="travel-season"
            label="Season"
            value={filters.season}
            onChange={(value) => updateFilter('season', value)}
            options={seasons.map((value) => ({ value: value.toLowerCase(), label: value === 'all' ? 'Any season' : value }))}
          />
          <SelectField
            id="daily-budget"
            label="Daily budget"
            value={filters.budget}
            onChange={(value) => updateFilter('budget', value)}
            options={[
              { value: 'all', label: 'Any budget' },
              { value: 'under-125', label: 'Under $125 / day' },
              { value: '125-175', label: '$125–175 / day' },
              { value: 'over-175', label: 'Over $175 / day' },
            ]}
          />
          <SelectField
            id="sort-destinations"
            label="Sort by"
            value={filters.sort}
            onChange={(value) => updateFilter('sort', value)}
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'name', label: 'Name A–Z' },
              { value: 'cost-low', label: 'Budget: low to high' },
              { value: 'cost-high', label: 'Budget: high to low' },
              { value: 'rating', label: 'Top rated' },
            ]}
          />
        </div>

        {activeFilters.length > 0 && (
          <div className={styles.activeFilters} aria-label="Active filters">
            <span>Filtering by</span>
            {activeFilters.map((filter) => (
              <button
                type="button"
                key={filter.key}
                onClick={() => updateFilter(filter.key, filter.key === 'query' ? '' : 'all')}
                aria-label={`Remove ${filter.label} filter`}
              >
                {filter.label} <X size={13} />
              </button>
            ))}
            <button type="button" className={styles.clearFilters} onClick={clearFilters}>
              Clear all
            </button>
          </div>
        )}

        {visibleDestinations.length > 0 ? (
          <>
            <div className={styles.destinationGrid} data-explore-results>
              {visibleDestinations.map((destination) => (
                <div key={destination.slug} data-destination-card>
                  <DestinationCard destination={destination} editorial showOverview />
                </div>
              ))}
            </div>
            {pageCount > 1 && (
              <nav className={styles.pagination} aria-label="Destination pages">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ArrowLeft size={16} /> <span>Previous</span>
                </button>
                <div>
                  {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                    <button
                      type="button"
                      key={pageNumber}
                      className={currentPage === pageNumber ? styles.pageActive : ''}
                      aria-current={currentPage === pageNumber ? 'page' : undefined}
                      aria-label={`Page ${pageNumber}`}
                      onClick={() => setPage(pageNumber)}
                    >
                      {pageNumber}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
                  disabled={currentPage === pageCount}
                  aria-label="Next page"
                >
                  <span>Next</span> <ArrowRight size={16} />
                </button>
              </nav>
            )}
          </>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyMark}><Search size={19} /></span>
            <p className={styles.kicker}>A quieter corner of the map</p>
            <h3>No places found this time.</h3>
            <p>Try a broader search or clear a filter to open up the possibilities.</p>
            <button type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </section>
    </div>
  );
}
