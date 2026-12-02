import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';

import { TripPlannerBoard } from '@/components/TripPlannerBoard';
import styles from './page.module.css';

export default function TripPlannerPage() {
  return (
    <div className={styles.wrapper}>
      <header className={styles.heading}>
        <div className={styles.headingCopy}>
          <p className={styles.eyebrow}><Compass size={14} aria-hidden="true" /> THE JOURNEY STARTS HERE</p>
          <h1>Make room for <em>the journey.</em></h1>
          <p className={styles.intro}>
            Gather the details, keep your plans close, and let the good parts take shape.
          </p>
        </div>
        <Link className={styles.savedLink} href="/trips">
          See all trips <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>
      <TripPlannerBoard />
    </div>
  );
}
