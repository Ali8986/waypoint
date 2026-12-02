'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { Button, Card, Group, Rating, Stack, Text } from '@mantine/core';
import { MapPin, Heart, ArrowUpRight } from 'lucide-react';

import { useWaypointStore } from '@/lib/store';
import styles from './DestinationCard.module.css';

export function DestinationCard({ destination, editorial = false, showOverview = false }) {
  const wishlist = useWaypointStore((state) => state.wishlist);
  const toggleWishlist = useWaypointStore((state) => state.toggleWishlist);
  const reduceMotion = useReducedMotion();
  const inWishlist = wishlist.includes(destination.slug);

  if (editorial) {
    return (
      <motion.article
        className={styles.editorialCard}
        whileHover={reduceMotion ? undefined : { y: -5 }}
        transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
      >
        <div className={styles.editorialImageWrap}>
          <Link href={`/destinations/${destination.slug}`} className={styles.editorialImageLink}>
            <Image
              src={destination.image}
              alt={`${destination.name}, ${destination.country}`}
              fill
              sizes="(max-width: 560px) 100vw, (max-width: 800px) 50vw, 33vw"
              className={styles.editorialImage}
            />
            <span className={styles.editorialShade} />
            <span className={styles.editorialLabel}>{destination.style} / ESCAPE</span>
            <span className={styles.editorialTitle}>{destination.name}</span>
            <span className={styles.editorialLocation}>
              <MapPin size={13} /> {destination.city}, {destination.country}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => toggleWishlist(destination.slug)}
            className={`${styles.wishlist} ${styles.editorialWishlist} ${inWishlist ? styles.active : ''}`}
            aria-label={`${inWishlist ? 'Remove' : 'Save'} ${destination.name} ${inWishlist ? 'from' : 'to'} wishlist`}
            aria-pressed={inWishlist}
          >
            <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className={styles.editorialDetails}>
          <div className={styles.editorialRating}>
            <Rating value={destination.rating} readOnly size="xs" />
            <span>{destination.rating.toFixed(1)} / 5</span>
          </div>
          <span className={styles.editorialBudget}>From ${destination.dailyCost} / day</span>
          {showOverview && (
            <p className={styles.editorialSummary}>{destination.overview}</p>
          )}
          <Link href={`/destinations/${destination.slug}`} className={styles.editorialExplore}>
            Discover place <ArrowUpRight size={15} />
          </Link>
        </div>
      </motion.article>
    );
  }

  return (
    <Card p={0} radius="lg" className={styles.card} withBorder>
      <div className={styles.imageWrap}>
        <Image
          src={destination.image}
          alt={destination.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className={styles.image}
        />
        <button
          type="button"
          onClick={() => toggleWishlist(destination.slug)}
          className={`${styles.wishlist} ${inWishlist ? styles.active : ''}`}
          aria-label={`${inWishlist ? 'Remove' : 'Save'} ${destination.name} ${inWishlist ? 'from' : 'to'} wishlist`}
          aria-pressed={inWishlist}
        >
          <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
        </button>
      </div>

      <Stack gap="sm" p="lg">
        <Group justify="space-between" align="center">
          <Text fw={700} size="lg">{destination.name}</Text>
          <Text size="sm" c="dimmed">{destination.budget}</Text>
        </Group>

        <Group gap="xs" c="dimmed" className={styles.meta}>
          <MapPin size={14} />
          <Text size="sm">{destination.city}, {destination.country}</Text>
        </Group>

        <Group gap={4} align="center">
          <Rating value={destination.rating} readOnly />
          <Text size="sm" c="dimmed">{destination.rating}</Text>
        </Group>

        <Text size="sm" c="dimmed" className={styles.summary}>
          {destination.overview}
        </Text>

        <Group justify="space-between" align="center">
          <Text size="sm" fw={600}>From ${destination.dailyCost}/day</Text>
          <Button
            component="a"
            href={`/destinations/${destination.slug}`}
            variant="light"
            rightSection={<ArrowUpRight size={14} />}
          >
            Explore
          </Button>
        </Group>
      </Stack>
    </Card>
  );
}
