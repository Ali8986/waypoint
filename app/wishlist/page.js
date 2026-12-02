'use client';

import { Button, Card, SimpleGrid, Stack, Text, Title } from '@mantine/core';

import { DestinationCard } from '@/components/DestinationCard';
import { destinations } from '@/lib/data';
import { useWaypointStore } from '@/lib/store';
import styles from './page.module.css';

export default function WishlistPage() {
  const wishlist = useWaypointStore((state) => state.wishlist);
  const saved = destinations.filter((destination) => wishlist.includes(destination.slug));

  return (
    <Stack gap="lg">
      <div className={styles.heading}>
        <Text fw={700} c="blue">Wishlist</Text>
        <Title order={1}>Saved places</Title>
      </div>

      {saved.length ? (
        <SimpleGrid cols={{ base: 1, md: 2, lg: 3 }} spacing="lg">
          {saved.map((destination) => (
            <DestinationCard key={destination.slug} destination={destination} />
          ))}
        </SimpleGrid>
      ) : (
        <Card withBorder radius="lg" className={styles.empty}>
          <Title order={3}>No saved destinations yet.</Title>
          <Text c="dimmed" mt="sm">Explore destinations and save the ones you want to revisit.</Text>
          <Button component="a" href="/explore" mt="lg">
            Explore destinations
          </Button>
        </Card>
      )}
    </Stack>
  );
}
