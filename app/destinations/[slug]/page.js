import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { DestinationGuide } from '@/components/DestinationGuide';
import { destinations } from '@/lib/data';
import styles from './page.module.css';

export default async function DestinationDetailPage({ params }) {
  const { slug } = await params;
  const destination = destinations.find((item) => item.slug === slug) ?? destinations[0];
  const related = destinations
    .filter((item) => item.slug !== destination.slug)
    .sort((a, b) => {
      const score = (item) => (
        Number(item.style === destination.style)
        + Number(item.category === destination.category)
        + Number(item.region === destination.region)
      );
      return score(b) - score(a);
    })
    .slice(0, 3);

  return (
    <div className={styles.page}>
      <Link href="/explore" className={styles.backLink}>
        <ArrowLeft size={15} aria-hidden="true" />
        Back to explore
      </Link>
      <DestinationGuide destination={destination} related={related} />
    </div>
  );
}
