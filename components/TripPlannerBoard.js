'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, NumberInput, Select, Text, TextInput, Textarea } from '@mantine/core';
import { CalendarRange, Compass, Plus, RotateCcw, Save, Trash2 } from 'lucide-react';

import { destinations } from '@/lib/data';
import { useWaypointStore } from '@/lib/store';
import { getTripDestinationSlugs, isValidTripDate } from '@/lib/trips';
import { TripSummaryCard } from '@/components/TripSummaryCard';
import styles from './TripPlannerBoard.module.css';

const tripSchema = z.object({
  name: z.string().trim().min(2, 'Enter a trip title with at least 2 characters.'),
  destination: z.string()
    .min(1, 'Choose a destination.')
    .refine((slug) => !slug || destinations.some((destination) => destination.slug === slug), 'Choose a destination from the list.'),
  travelers: z.number({ error: 'Enter the number of travelers.' })
    .int('Use a whole number of travelers.')
    .min(1, 'At least 1 traveler is required.')
    .max(12, 'A trip can include up to 12 travelers.'),
  startDate: z.string()
    .min(1, 'Choose a start date.')
    .refine((date) => !date || isValidTripDate(date), 'Enter a valid start date.'),
  endDate: z.string()
    .min(1, 'Choose an end date.')
    .refine((date) => !date || isValidTripDate(date), 'Enter a valid end date.'),
  notes: z.string().max(200, 'Keep trip notes under 200 characters.'),
}).superRefine(({ startDate, endDate }, context) => {
  if (isValidTripDate(startDate) && isValidTripDate(endDate) && endDate <= startDate) {
    context.addIssue({
      code: 'custom',
      path: ['endDate'],
      message: 'End date must be after the start date.',
    });
  }
});

const emptyTrip = {
  name: '',
  destination: 'kyoto',
  travelers: 2,
  startDate: '',
  endDate: '',
  notes: '',
};

function getTripFormValues(trip) {
  const knownDestination = destinations.find((destination) => destination.slug === trip.slug)
    ?? destinations.find((destination) => destination.name === trip.destination);

  return {
    name: trip.name ?? '',
    destination: knownDestination?.slug ?? '',
    travelers: trip.travelers ?? 1,
    startDate: trip.startDate ?? '',
    endDate: trip.endDate ?? '',
    notes: trip.notes ?? '',
  };
}

export function TripPlannerBoard() {
  const trips = useWaypointStore((state) => state.trips);
  const addTrip = useWaypointStore((state) => state.addTrip);
  const updateTrip = useWaypointStore((state) => state.updateTrip);
  const deleteTrip = useWaypointStore((state) => state.deleteTrip);
  const [editingTripId, setEditingTripId] = useState(null);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [feedback, setFeedback] = useState('');
  const deleteDialogRef = useRef(null);

  const destinationOptions = useMemo(
    () => destinations.map((destination) => ({ value: destination.slug, label: destination.name })),
    [],
  );

  const form = useForm({
    resolver: zodResolver(tripSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: emptyTrip,
  });
  const startDate = useWatch({ control: form.control, name: 'startDate' });
  const editingTrip = trips.find((trip) => trip.id === editingTripId);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!tripToDelete || !dialog || dialog.open) return undefined;

    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [tripToDelete]);

  const resetForm = () => {
    setEditingTripId(null);
    setFeedback('');
    form.reset(emptyTrip);
  };

  const onSubmit = (values) => {
    const selectedDestination = destinations.find(
      (destination) => destination.slug === values.destination,
    );
    if (!selectedDestination) return;

    if (editingTrip) {
      const destinationSlugs = getTripDestinationSlugs({
        ...editingTrip,
        slug: values.destination,
      });
      const tripNames = destinationSlugs.map(
        (slug) => destinations.find((destination) => destination.slug === slug)?.name ?? slug,
      );

      const updateResult = updateTrip(editingTrip.id, {
        ...editingTrip,
        name: values.name,
        destination: tripNames.join(' · '),
        slug: values.destination,
        startDate: values.startDate,
        endDate: values.endDate,
        travelers: values.travelers,
        notes: values.notes,
      });
      if (!updateResult.success) {
        const activityNames = updateResult.activities?.map((activity) => activity.title || 'Untitled activity');
        setFeedback(updateResult.reason === 'activities-outside-trip-dates'
          ? `Trip dates cannot exclude scheduled activities: ${activityNames.join(', ')}.`
          : 'Trip dates must be valid and the end date cannot be before the start date.');
        return;
      }

      resetForm();
      setFeedback(`${values.name} was updated.`);
      return;
    }

    const tripId = `trip-${crypto.randomUUID()}`;
    const activityId = `a-${crypto.randomUUID()}`;

    addTrip({
      id: tripId,
      name: values.name,
      destination: selectedDestination.name,
      slug: values.destination,
      startDate: values.startDate,
      endDate: values.endDate,
      travelers: values.travelers,
      notes: values.notes || 'Build a relaxed, design-led itinerary.',
      activities: [
        {
          id: activityId,
          date: values.startDate,
          title: 'Arrival and check-in',
          startTime: '15:00',
          notes: 'Settle in and plan the first walk.',
          order: 0,
        },
      ],
    });
    form.reset(emptyTrip);
    setFeedback(`${values.name} was added to your trips.`);
  };

  const startEditing = (trip) => {
    setEditingTripId(trip.id);
    setFeedback('');
    form.reset(getTripFormValues(trip));
  };

  const requestDelete = (trip) => setTripToDelete(trip);

  const confirmDelete = () => {
    if (!tripToDelete) return;

    deleteTrip(tripToDelete.id);
    if (editingTripId === tripToDelete.id) resetForm();
    setFeedback(`${tripToDelete.name} was deleted.`);
    setTripToDelete(null);
  };

  const cancelDelete = () => setTripToDelete(null);

  return (
    <div className={styles.workspace}>
      <section className={styles.formPanel} aria-labelledby="trip-form-title">
        <div className={styles.panelHeading}>
          <div className={styles.panelIcon} aria-hidden="true">
            {editingTrip ? <Save size={19} /> : <CalendarRange size={19} />}
          </div>
          <div>
            <p className={styles.eyebrow}>{editingTrip ? 'A THOUGHTFUL UPDATE' : 'BEGIN WITH THE DETAILS'}</p>
            <h2 id="trip-form-title">{editingTrip ? 'Edit your trip' : 'Create a new trip'}</h2>
            <p className={styles.panelCopy}>
              {editingTrip
                ? 'Adjust the outline while keeping your saved itinerary intact.'
                : 'Set the scene for a journey worth remembering.'}
            </p>
          </div>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className={styles.form} noValidate>
          <TextInput
            label="Trip title"
            placeholder="A name for this journey"
            autoComplete="off"
            {...form.register('name')}
            error={form.formState.errors.name?.message}
          />

          <Controller
            name="destination"
            control={form.control}
            render={({ field, fieldState }) => (
              <Select
                label="Destination"
                placeholder="Choose a destination"
                data={destinationOptions}
                value={field.value || null}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                error={fieldState.error?.message}
                searchable
                comboboxProps={{ withinPortal: true }}
              />
            )}
          />

          <Controller
            name="travelers"
            control={form.control}
            render={({ field, fieldState }) => (
              <NumberInput
                label="Travelers"
                min={1}
                max={12}
                clampBehavior="none"
                allowDecimal={false}
                value={field.value ?? ''}
                onChange={(value) => field.onChange(value === '' ? undefined : Number(value))}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
                error={fieldState.error?.message}
              />
            )}
          />

          <div className={styles.dateFields}>
            <TextInput
              type="date"
              label="Start date"
              {...form.register('startDate')}
              error={form.formState.errors.startDate?.message}
            />
            <TextInput
              type="date"
              label="End date"
              min={startDate || undefined}
              {...form.register('endDate')}
              error={form.formState.errors.endDate?.message}
            />
          </div>

          <Textarea
            label="Trip notes"
            placeholder="What would make this journey feel like yours?"
            minRows={3}
            maxRows={6}
            autosize
            {...form.register('notes')}
            error={form.formState.errors.notes?.message}
          />

          <div className={styles.formActions}>
            <Button type="submit" color="forest" leftSection={editingTrip ? <Save size={16} /> : <Plus size={16} />}>
              {editingTrip ? 'Save changes' : 'Save trip'}
            </Button>
            {editingTrip && (
              <Button
                type="button"
                variant="subtle"
                color="forest"
                leftSection={<RotateCcw size={15} />}
                onClick={resetForm}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <p className={styles.feedback} role="status" aria-live="polite">
          {feedback}
        </p>
      </section>

      <section className={styles.tripCollection} aria-labelledby="saved-trips-title">
        <div className={styles.collectionHeading}>
          <div>
            <p className={styles.eyebrow}>YOUR JOURNEYS</p>
            <h2 id="saved-trips-title">The trip <em>book.</em></h2>
          </div>
          <span className={styles.tripCount}>{trips.length} {trips.length === 1 ? 'trip' : 'trips'}</span>
        </div>

        {trips.length > 0 ? (
          <div className={styles.tripList}>
            {trips.map((trip) => (
              <TripSummaryCard
                key={trip.id}
                trip={trip}
                onEdit={() => startEditing(trip)}
                onDelete={() => requestDelete(trip)}
              />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}><Compass size={23} strokeWidth={1.5} /></span>
            <p className={styles.eyebrow}>A FRESH PAGE</p>
            <h3>Your next journey starts here.</h3>
            <Text c="dimmed" size="sm">Create a trip outline and it will be saved here for you.</Text>
          </div>
        )}
      </section>

      <dialog
        ref={deleteDialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-trip-title"
        aria-describedby="delete-trip-description"
        onCancel={(event) => {
          event.preventDefault();
          cancelDelete();
        }}
      >
        {tripToDelete && (
          <>
            <p className={styles.eyebrow}>PLEASE CONFIRM</p>
            <h2 id="delete-trip-title">Delete {tripToDelete.name}?</h2>
            <p id="delete-trip-description">
              This trip will be removed from your saved journeys. This action cannot be undone.
            </p>
            <div className={styles.dialogActions}>
              <Button type="button" variant="default" onClick={cancelDelete}>Keep trip</Button>
              <Button type="button" color="red" leftSection={<Trash2 size={15} />} onClick={confirmDelete}>
                Delete trip
              </Button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
