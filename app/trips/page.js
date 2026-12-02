'use client';

import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';

import { TripSummaryCard } from '@/components/TripSummaryCard';
import { useWaypointStore } from '@/lib/store';
import styles from './page.module.css';

export default function TripsPage() {
  const trips = useWaypointStore((state) => state.trips);

  return (
    <div className={styles.page}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}><Compass size={14} aria-hidden="true" /> YOUR WAYPOINTS</p>
          <h1>Your journeys, <em>gathered.</em></h1>
          <p className={styles.intro}>A little collection of places you have in mind and moments you are looking forward to.</p>
        </div>
        <Link className={styles.planLink} href="/trip-planner">
          Plan another trip <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      {trips.length > 0 ? (
        <section className={styles.tripGrid} aria-label="Saved trips">
          {trips.map((trip) => <TripSummaryCard key={trip.id} trip={trip} />)}
        </section>
      ) : (
        <section className={styles.emptyState} aria-labelledby="trips-empty-title">
          <span className={styles.emptyIcon}><Compass size={25} strokeWidth={1.5} aria-hidden="true" /></span>
          <p className={styles.eyebrow}>A FRESH PAGE</p>
          <h2 id="trips-empty-title">Your next journey starts here.</h2>
          <p>Save a trip outline and you will find it waiting here.</p>
          <Link className={styles.planLink} href="/trip-planner">
            Start planning <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </section>
      )}
    </div>
  );
}
