import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CalendarDays, Compass, ListChecks, MapPin, Pencil, Trash2, Users } from 'lucide-react';

import { destinations } from '@/lib/data';
import { formatTripDateRange, getTripDestinationSlugs, getTripStatus } from '@/lib/trips';
import styles from './TripSummaryCard.module.css';

const statusLabels = {
  upcoming: 'Upcoming',
  'in-progress': 'In progress',
  past: 'Past trip',
  'dates-to-confirm': 'Dates to confirm',
};

export function TripSummaryCard({ trip, onEdit, onDelete }) {
  const imageDestination = destinations.find(
    (destination) => getTripDestinationSlugs(trip).includes(destination.slug),
  );
  const status = getTripStatus(trip);
  const activityCount = Array.isArray(trip.activities) ? trip.activities.length : 0;

  return (
    <article className={styles.card}>
      <div className={styles.cover}>
        {imageDestination ? (
          <Image
            src={imageDestination.image}
            alt={`${imageDestination.name} destination`}
            fill
            sizes="(max-width: 880px) 100vw, (max-width: 1200px) 45vw, 560px"
            className={styles.image}
          />
        ) : (
          <div className={styles.imageFallback} aria-label="Destination image unavailable">
            <Compass size={32} strokeWidth={1.35} aria-hidden="true" />
          </div>
        )}
        <span className={`${styles.status} ${styles[status]}`}>
          <span aria-hidden="true" />
          {statusLabels[status]}
        </span>
        <span className={styles.coverLabel}>WAYPOINT · TRIP NOTES</span>
      </div>

      <div className={styles.content}>
        <div className={styles.titleGroup}>
          <p className={styles.destination}><MapPin size={14} aria-hidden="true" /> {trip.destination}</p>
          <h3>{trip.name}</h3>
        </div>

        <div className={styles.details}>
          <span><CalendarDays size={15} aria-hidden="true" /> {formatTripDateRange(trip.startDate, trip.endDate)}</span>
          <span><Users size={15} aria-hidden="true" /> {trip.travelers} {trip.travelers === 1 ? 'traveler' : 'travelers'}</span>
          <span><ListChecks size={15} aria-hidden="true" /> {activityCount} {activityCount === 1 ? 'activity' : 'activities'}</span>
        </div>

        {trip.notes && <p className={styles.notes}>{trip.notes}</p>}

        <Link className={styles.itineraryLink} href={`/trips/${encodeURIComponent(trip.id)}`}>
          Open itinerary <ArrowRight size={15} aria-hidden="true" />
        </Link>

        {(onEdit || onDelete) && (
          <div className={styles.actions}>
            {onEdit && (
              <button type="button" className={styles.editButton} onClick={onEdit}>
                <Pencil size={14} aria-hidden="true" /> Edit trip
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className={styles.deleteButton}
                onClick={onDelete}
                aria-label={`Delete ${trip.name}`}
              >
                <Trash2 size={15} aria-hidden="true" /> Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
