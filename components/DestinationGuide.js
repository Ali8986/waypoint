'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Compass,
  Heart,
  MapPin,
  Star,
  X,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { DetailMap } from '@/components/DetailMap';
import { DestinationCard } from '@/components/DestinationCard';
import { destinations } from '@/lib/data';
import { useWaypointStore } from '@/lib/store';
import { addDestinationToTrip, getTripDestinationSlugs } from '@/lib/trips';
import styles from './DestinationGuide.module.css';

gsap.registerPlugin(ScrollTrigger);

function DestinationActions({ destination }) {
  const tripDialogRef = useRef(null);
  const wishlist = useWaypointStore((state) => state.wishlist);
  const toggleWishlist = useWaypointStore((state) => state.toggleWishlist);
  const trips = useWaypointStore((state) => state.trips);
  const updateTrip = useWaypointStore((state) => state.updateTrip);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState('');
  const [feedback, setFeedback] = useState('');
  const inWishlist = wishlist.includes(destination.slug);
  const selectedTrip = trips.find((trip) => trip.id === selectedTripId) ?? trips[0];
  const plannedHere = selectedTrip
    ? getTripDestinationSlugs(selectedTrip).includes(destination.slug)
    : false;

  useEffect(() => {
    const dialog = tripDialogRef.current;
    if (dialogOpen && dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [dialogOpen]);

  const addToTrip = () => {
    if (!selectedTrip) return;
    const updatedTrip = addDestinationToTrip(selectedTrip, destination, destinations);

    if (!updatedTrip) {
      setFeedback(`${destination.name} is already in ${selectedTrip.name}.`);
      return;
    }

    updateTrip(selectedTrip.id, updatedTrip);
    setFeedback(`${destination.name} was added to ${selectedTrip.name}.`);
  };

  return (
    <>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryAction}
          onClick={() => {
            setFeedback('');
            setDialogOpen(true);
          }}
        >
          Add to a trip <ArrowUpRight size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${styles.wishlistAction} ${inWishlist ? styles.wishlistActive : ''}`}
          onClick={() => toggleWishlist(destination.slug)}
          aria-pressed={inWishlist}
        >
          <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} aria-hidden="true" />
          {inWishlist ? 'Saved to wishlist' : 'Save for later'}
        </button>
      </div>

      {dialogOpen && (
        <dialog
          ref={tripDialogRef}
          className={styles.tripDialog}
          aria-labelledby="add-trip-title"
          onCancel={(event) => {
            event.preventDefault();
            setDialogOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
            <button
              type="button"
              className={styles.dialogClose}
              onClick={() => setDialogOpen(false)}
              aria-label="Close add to trip dialog"
            >
              <X size={18} />
            </button>
            <p className={styles.sectionKicker}>Make room for a new place</p>
            <h2 id="add-trip-title">Add {destination.name} to a trip</h2>
            {trips.length > 0 ? (
              <>
                <label className={styles.tripSelectLabel} htmlFor="trip-selection">
                  Choose an itinerary
                </label>
                <select
                  id="trip-selection"
                  className={styles.tripSelect}
                  value={selectedTrip?.id ?? ''}
                  onChange={(event) => {
                    setSelectedTripId(event.currentTarget.value);
                    setFeedback('');
                  }}
                >
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.id}>{trip.name}</option>
                  ))}
                </select>
                <p className={styles.tripPreview}>
                  {selectedTrip
                    ? getTripDestinationSlugs(selectedTrip)
                      .map((slug) => destinations.find((item) => item.slug === slug)?.name ?? slug)
                      .join(' · ')
                    : 'Your saved places will appear in this trip.'}
                </p>
                <button
                  type="button"
                  className={styles.confirmTrip}
                  onClick={addToTrip}
                  disabled={!selectedTrip || plannedHere}
                >
                  {plannedHere ? 'Already in this trip' : 'Add destination'}
                </button>
                {feedback && (
                  <p className={styles.tripFeedback} role="status">
                    <Check size={15} /> {feedback}
                  </p>
                )}
              </>
            ) : (
              <>
                <p className={styles.tripPreview}>Create an itinerary first, then add this place to it.</p>
                <Link href="/trip-planner" className={styles.confirmTrip}>
                  Create a trip <ArrowUpRight size={15} />
                </Link>
              </>
            )}
        </dialog>
      )}
    </>
  );
}

export function DestinationGuide({ destination, related }) {
  const rootRef = useRef(null);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const openerRef = useRef(null);
  const activePhotoRef = useRef(null);
  const [activePhoto, setActivePhoto] = useState(null);
  const photos = destination.gallery ?? [];
  const lightboxOpen = activePhoto !== null;

  useEffect(() => {
    activePhotoRef.current = activePhoto;
  }, [activePhoto]);
  const attractions = destination.attractions ?? [];
  const activities = destination.activities ?? [];
  const facts = [
    { Icon: CalendarDays, label: 'Best time to visit', value: destination.bestTime },
    { Icon: Compass, label: 'Travel style', value: destination.style },
    {
      label: 'Estimated daily spend',
      value: Number.isFinite(destination.dailyCost) ? `About $${destination.dailyCost} / day` : null,
      symbol: '$',
    },
    {
      Icon: Star,
      label: 'Traveler rating',
      value: Number.isFinite(destination.rating) ? `${destination.rating.toFixed(1)} / 5` : null,
    },
  ].filter((fact) => fact.value != null && fact.value !== '');

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from('[data-guide-eyebrow]', { autoAlpha: 0, y: 12, duration: 0.45 })
          .from('[data-guide-title]', { autoAlpha: 0, y: 26, duration: 0.75 }, '-=0.2')
          .from('[data-guide-copy], [data-guide-actions]', {
            autoAlpha: 0,
            y: 15,
            duration: 0.55,
            stagger: 0.1,
          }, '-=0.25')
          .fromTo('[data-guide-image]', {
            clipPath: 'inset(0 0 0 100%)',
          }, {
            clipPath: 'inset(0 0 0 0)',
            duration: 1.05,
            ease: 'power3.inOut',
            clearProps: 'clipPath',
          }, 0.05);

        root.querySelectorAll('[data-guide-reveal]').forEach((section) => {
          gsap.from(section, {
            autoAlpha: 0,
            y: 20,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        const galleryItems = root.querySelectorAll('[data-gallery-item]');
        if (galleryItems.length) {
          gsap.from(galleryItems, {
            autoAlpha: 0,
            y: 16,
            duration: 0.6,
            stagger: 0.09,
            ease: 'power2.out',
            clearProps: 'opacity,visibility,transform',
            scrollTrigger: {
              trigger: '[data-guide-gallery]',
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          });
        }
      }, root);

      return () => context.revert();
    });

    return () => media.revert();
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return undefined;

    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setActivePhoto(null);
      } else if (event.key === 'ArrowRight') {
        setActivePhoto((activePhotoRef.current + 1) % photos.length);
      } else if (event.key === 'ArrowLeft') {
        setActivePhoto((activePhotoRef.current - 1 + photos.length) % photos.length);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (dialog.open) dialog.close();
    };
  }, [lightboxOpen, photos.length]);

  useEffect(() => {
    if (activePhoto === null && openerRef.current) openerRef.current.focus();
  }, [activePhoto]);

  const closeLightbox = () => setActivePhoto(null);
  const showPhoto = (index, event) => {
    openerRef.current = event.currentTarget;
    setActivePhoto(index);
  };
  const locationLabel = [destination.city, destination.country].filter(Boolean).join(', ') || destination.name;
  const coordinates = destination.coordinates;

  return (
    <div className={styles.guide} ref={rootRef}>
      <section className={styles.hero} aria-labelledby="destination-title">
        <div className={styles.heroImageWrap}>
          <Image
            src={destination.image}
            alt={`${destination.name}, ${destination.country}`}
            fill
            loading="eager"
            sizes="(max-width: 800px) 100vw, 94vw"
            className={styles.heroImage}
            data-guide-image
          />
          <span className={styles.heroShade} />
        </div>
        <div className={styles.heroTopline} data-guide-eyebrow>
          {destination.region && <span><MapPin size={13} /> {destination.region}</span>}
          <span>{destination.style ? `${destination.style} / TRAVEL GUIDE` : 'TRAVEL GUIDE'}</span>
        </div>
        <div className={styles.heroContent}>
          <p className={styles.heroLocation} data-guide-copy>
            <MapPin size={15} /> {locationLabel}
          </p>
          <h1 id="destination-title" className={styles.heroTitle} data-guide-title>
            {destination.name}{destination.country && <><span>,</span><br /><em>{destination.country}</em></>}
          </h1>
          {destination.overview && <p className={styles.heroSummary} data-guide-copy>{destination.overview}</p>}
          <div data-guide-actions>
            <DestinationActions destination={destination} />
          </div>
        </div>
        {destination.region && (
          <span className={styles.heroIndex}>A FIELD GUIDE <span>—</span> {destination.region}</span>
        )}
      </section>

      {facts.length > 0 && (
        <section className={styles.facts} aria-label={`${destination.name} at a glance`} data-guide-reveal>
          {facts.map(({ Icon, label, value, symbol }) => (
            <div className={styles.fact} key={label}>
              {Icon ? <Icon size={17} aria-hidden="true" /> : <span className={styles.currencyMark}>{symbol}</span>}
              <div><span>{label}</span><strong>{value}</strong></div>
            </div>
          ))}
        </section>
      )}

      {destination.travelNotes && (
        <section className={styles.introduction} data-guide-reveal>
          <div className={styles.sectionLead}>
            <p className={styles.sectionKicker}>A sense of place</p>
            <h2>Find your own way <em>through.</em></h2>
          </div>
          <div className={styles.introductionCopy}>
            <p className={styles.travelNote}>{destination.travelNotes}</p>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section className={styles.gallerySection} aria-labelledby="gallery-title" data-guide-gallery>
          <div className={styles.sectionHeading} data-guide-reveal>
            <div>
              <p className={styles.sectionKicker}>Through the lens</p>
              <h2 id="gallery-title">A closer <em>look.</em></h2>
            </div>
            <span>{String(photos.length).padStart(2, '0')} photographs</span>
          </div>
          <div className={styles.galleryGrid}>
            {photos.map((photo, index) => (
              <button
                type="button"
                key={photo}
                className={`${styles.galleryTile} ${photos.length > 2 && index === 0 ? styles.galleryLead : ''}`}
                onClick={(event) => showPhoto(index, event)}
                aria-label={`Open photo ${index + 1} of ${photos.length} from ${destination.name}`}
                data-gallery-item
              >
                <Image
                  src={photo}
                  alt={`${locationLabel}, photograph ${index + 1}`}
                  fill
                  sizes="(max-width: 560px) 100vw, (max-width: 800px) 50vw, 60vw"
                  className={styles.galleryImage}
                />
                <span className={styles.galleryOpen}><ArrowUpRight size={17} /></span>
              </button>
            ))}
          </div>
        </section>
      )}

      {(attractions.length > 0 || activities.length > 0) && (
        <section className={styles.discoveryGrid} data-guide-reveal>
          {attractions.length > 0 && (
            <div className={styles.informationBlock}>
              <p className={styles.sectionKicker}>Worth your time</p>
              <h2>Places to <em>remember.</em></h2>
              <ul className={styles.attractionList}>
                {attractions.map((attraction, index) => (
                  <li key={attraction}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <strong>{attraction}</strong>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {activities.length > 0 && (
            <div className={styles.informationBlock}>
              <p className={styles.sectionKicker}>Good ways to spend a day</p>
              <h2>Experiences to <em>seek.</em></h2>
              <ul className={styles.activityList}>
                {activities.map((activity, index) => (
                  <li key={activity}>
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <p>{activity}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className={styles.locationSection} aria-labelledby="location-title" data-guide-reveal>
        <div className={styles.locationIntro}>
          <p className={styles.sectionKicker}>Find your bearings</p>
          <h2 id="location-title">A place on <em>the map.</em></h2>
          <p>{locationLabel}</p>
          {coordinates?.length === 2 && (
            <a
              className={styles.mapLink}
              href={`https://www.openstreetmap.org/?mlat=${coordinates[0]}&mlon=${coordinates[1]}#map=8/${coordinates[0]}/${coordinates[1]}`}
              target="_blank"
              rel="noreferrer"
            >
              View location on OpenStreetMap <ArrowUpRight size={15} />
            </a>
          )}
        </div>
        {coordinates?.length === 2
          ? <div className={styles.mapFrame}><DetailMap position={coordinates} title={locationLabel} /></div>
          : <p className={styles.mapFallback}>A map is not available for this destination yet.</p>}
      </section>

      {related.length > 0 && (
        <section className={styles.relatedSection} aria-labelledby="related-title" data-guide-reveal>
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.sectionKicker}>Keep following the feeling</p>
              <h2 id="related-title">More places to <em>consider.</em></h2>
            </div>
            <Link href="/explore" className={styles.allPlaces}>
              All destinations <ArrowRight size={15} />
            </Link>
          </div>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <DestinationCard key={item.slug} destination={item} editorial showOverview />
            ))}
          </div>
        </section>
      )}

      {activePhoto !== null && (
        <dialog
          ref={dialogRef}
          className={styles.lightbox}
          aria-label={`${destination.name} photo gallery`}
          onCancel={(event) => {
            event.preventDefault();
            closeLightbox();
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div className={styles.lightboxToolbar}>
            <span>{destination.name} <i>—</i> {activePhoto + 1} / {photos.length}</span>
            <button
              type="button"
              ref={closeButtonRef}
              onClick={closeLightbox}
              aria-label="Close photo gallery"
            >
              <X size={20} />
            </button>
          </div>
          <div className={styles.lightboxImageWrap}>
            <Image
              key={photos[activePhoto]}
              src={photos[activePhoto]}
              alt={`${locationLabel}, photograph ${activePhoto + 1}`}
              fill
              sizes="100vw"
              className={styles.lightboxImage}
            />
          </div>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxPrevious}`}
            onClick={() => setActivePhoto((index) => (index - 1 + photos.length) % photos.length)}
            aria-label="Previous photo"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            className={`${styles.lightboxNav} ${styles.lightboxNext}`}
            onClick={() => setActivePhoto((index) => (index + 1) % photos.length)}
            aria-label="Next photo"
          >
            <ArrowRight size={20} />
          </button>
        </dialog>
      )}
    </div>
  );
}
