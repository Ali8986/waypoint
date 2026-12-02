'use client';

import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Card, Group, MultiSelect, SegmentedControl, Stack, Text, TextInput } from '@mantine/core';

import { useWaypointStore } from '@/lib/store';
import styles from './ProfilePanel.module.css';

const profileSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  location: z.string().min(2),
  currency: z.enum(['USD', 'EUR', 'GBP', 'JPY']),
  theme: z.enum(['light', 'dark']),
  travelStyles: z.array(z.string()).min(1),
});

const styleOptions = ['Culture', 'Foodie', 'Wellness', 'Adventure', 'Luxury', 'Nature'];

export function ProfilePanel() {
  const profile = useWaypointStore((state) => state.profile);
  const setProfile = useWaypointStore((state) => state.setProfile);
  const setTheme = useWaypointStore((state) => state.setTheme);
  const setCurrency = useWaypointStore((state) => state.setCurrency);

  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile.name,
      email: profile.email,
      location: profile.location,
      currency: profile.currency,
      theme: profile.theme,
      travelStyles: profile.travelStyles,
    },
  });
  const travelStyles = useWatch({ control: form.control, name: 'travelStyles' });
  const currency = useWatch({ control: form.control, name: 'currency' });
  const theme = useWatch({ control: form.control, name: 'theme' });

  const onSubmit = (values) => {
    setProfile(values);
    setTheme(values.theme);
    setCurrency(values.currency);
  };

  return (
    <Card withBorder radius="lg" className={styles.card}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={styles.form}>
        <Stack gap="md">
          <Text fw={700} size="lg">Profile & preferences</Text>
          <TextInput label="Full name" {...form.register('name')} error={form.formState.errors.name?.message} />
          <TextInput label="Email" {...form.register('email')} error={form.formState.errors.email?.message} />
          <TextInput label="Home base" {...form.register('location')} error={form.formState.errors.location?.message} />

          <MultiSelect
            label="Preferred travel styles"
            data={styleOptions}
            {...form.register('travelStyles')}
            value={travelStyles}
            onChange={(value) => form.setValue('travelStyles', value)}
          />

          <Group grow>
            <TextInput label="Currency" readOnly value={currency} />
            <SegmentedControl
              label="Currency"
              data={['USD', 'EUR', 'GBP', 'JPY']}
              value={currency}
              onChange={(value) => form.setValue('currency', value)}
            />
          </Group>

          <SegmentedControl
            label="Theme"
            data={[{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }]}
            value={theme}
            onChange={(value) => form.setValue('theme', value)}
          />

          <Button type="submit">Save preferences</Button>
        </Stack>
      </form>
    </Card>
  );
}
