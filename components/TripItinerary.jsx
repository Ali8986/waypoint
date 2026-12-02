'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, TextInput, Textarea } from '@mantine/core';
import { useForm } from 'react-hook-form';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  Compass,
  MapPin,
  MoveDown,
  MoveUp,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';

import { destinations } from '@/lib/data';
import { useWaypointStore } from '@/lib/store';
import {
  addDaysToTripDate,
  detectActivityOverlaps,
  formatTripDateRange,
  getTripDestinationSlugs,
  groupActivitiesByDate,
  isValidActivityTime,
  isValidTripDate,
  normalizeTripActivitiesFromTrip,
  sortActivities,
  validateActivitySchedule,
} from '@/lib/trips';
import styles from './TripItinerary.module.css';

const activitySchema = z.object({
  title: z.string().trim().min(1, 'Enter an activity title.').max(120, 'Keep the title under 120 characters.'),
  category: z.string().trim().max(80, 'Keep the category under 80 characters.'),
  location: z.string().trim().max(160, 'Keep the location under 160 characters.'),
  date: z.string().refine(isValidTripDate, 'Choose a valid calendar date.'),
  startTime: z.string().refine((value) => !value || isValidActivityTime(value), 'Use a valid 24-hour time.'),
  endTime: z.string().refine((value) => !value || isValidActivityTime(value), 'Use a valid 24-hour time.'),
  notes: z.string().trim().max(1000, 'Keep notes under 1,000 characters.'),
}).superRefine(({ startTime, endTime }, context) => {
  if (startTime && endTime && isValidActivityTime(startTime) && isValidActivityTime(endTime) && endTime <= startTime) {
    context.addIssue({
      code: 'custom',
      path: ['endTime'],
      message: 'End time must be after the start time.',
    });
  }
});

const emptyActivity = (date = '') => ({
  title: '',
  category: '',
  location: '',
  date,
  startTime: '',
  endTime: '',
  notes: '',
});

function getTripImage(trip) {
  const tripSlugs = getTripDestinationSlugs(trip);
  return destinations.find((destination) => tripSlugs.includes(destination.slug));
}

function formatDay(date) {
  const calendarDate = new Date(`${date}T00:00:00.000Z`);
  return {
    weekday: new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(calendarDate),
    shortDate: new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(calendarDate),
    fullDate: new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(calendarDate),
  };
}

function formatActivityTime(activity) {
  if (activity.startTime && activity.endTime) return `${activity.startTime} – ${activity.endTime}`;
  if (activity.startTime) return activity.startTime;
  if (activity.endTime) return `End ${activity.endTime}`;
  return null;
}

export function TripItinerary({ tripId }) {
  const [hydrated, setHydrated] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [editingActivity, setEditingActivity] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [feedback, setFeedback] = useState('');
  const deleteDialogRef = useRef(null);

  const trip = useWaypointStore((state) => state.trips.find((item) => item.id === tripId));
  const addActivity = useWaypointStore((state) => state.addActivity);
  const updateActivity = useWaypointStore((state) => state.updateActivity);
  const deleteActivity = useWaypointStore((state) => state.deleteActivity);
  const reorderActivities = useWaypointStore((state) => state.reorderActivities);

  const form = useForm({
    resolver: zodResolver(activitySchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: emptyActivity(),
  });

  useEffect(() => {
    const persistApi = useWaypointStore.persist;
    const markHydrated = () => setHydrated(true);
    if (persistApi.hasHydrated()) {
      markHydrated();
      return undefined;
    }

    return persistApi.onFinishHydration(markHydrated);
  }, []);

  const validTripDates = Boolean(
    trip
    && isValidTripDate(trip.startDate)
    && isValidTripDate(trip.endDate)
    && trip.endDate >= trip.startDate,
  );
  const days = useMemo(() => {
    if (!validTripDates || !trip) return [];
    const result = [];
    let date = trip.startDate;
    while (date <= trip.endDate) {
      result.push(date);
      date = addDaysToTripDate(date, 1);
      if (!date) break;
    }
    return result;
  }, [trip, validTripDates]);
  const activeDate = days.includes(selectedDate) ? selectedDate : (days[0] ?? '');

  const normalizedActivities = useMemo(
    () => (trip ? normalizeTripActivitiesFromTrip(trip) : []),
    [trip],
  );
  const activitiesByDate = useMemo(
    () => groupActivitiesByDate(normalizedActivities),
    [normalizedActivities],
  );
  const selectedActivities = useMemo(
    () => sortActivities(activitiesByDate[activeDate] ?? []),
    [activitiesByDate, activeDate],
  );
  const dayIndex = days.indexOf(activeDate);
  const tripImage = trip ? getTripImage(trip) : null;
  const tripDateRange = trip
    ? (trip.startDate === trip.endDate ? formatDay(trip.startDate).fullDate : formatTripDateRange(trip.startDate, trip.endDate))
    : '';

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!activityToDelete || !dialog || dialog.open) return undefined;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [activityToDelete]);

  const resetActivityForm = () => {
    form.reset(emptyActivity(activeDate));
    setEditingActivity(null);
    setFormOpen(false);
    setFeedback('');
  };

  const beginAddActivity = () => {
    setEditingActivity(null);
    form.reset(emptyActivity(activeDate));
    setFormOpen(true);
    setFeedback('');
  };

  const beginEditActivity = (activity) => {
    setEditingActivity(activity);
    form.reset({
      title: activity.title ?? '',
      category: activity.category ?? '',
      location: activity.location ?? '',
      date: activity.date ?? selectedDate,
      startTime: activity.startTime ?? '',
      endTime: activity.endTime ?? '',
      notes: activity.notes ?? '',
    });
    setFormOpen(true);
    setFeedback('');
  };

  const onSubmit = (values) => {
    if (!trip) return;

    const activity = editingActivity
      ? {
        ...values,
        id: editingActivity.id,
        ...(Number.isFinite(editingActivity.order) ? { order: editingActivity.order } : {}),
      }
      : {
        title: values.title,
        date: values.date,
        ...Object.fromEntries(
          ['category', 'location', 'startTime', 'endTime', 'notes']
            .filter((field) => values[field])
            .map((field) => [field, values[field]]),
        ),
      };
    const scheduleErrors = validateActivitySchedule(
      activity,
      trip,
      normalizedActivities,
    );
    if (scheduleErrors.length > 0) {
      scheduleErrors.forEach((error) => {
        form.setError(error.field, { type: 'validate', message: error.message });
      });

      const overlap = detectActivityOverlaps([
        activity,
        ...normalizedActivities.filter((item) => item.id !== activity.id),
      ])
        .find((item) => item.firstId === activity.id || item.secondId === activity.id);
      if (overlap) {
        const conflictingId = overlap.firstId === activity.id ? overlap.secondId : overlap.firstId;
        const conflictingActivity = normalizedActivities.find((item) => item.id === conflictingId);
        const conflictTime = conflictingActivity ? formatActivityTime(conflictingActivity) : null;
        setFeedback(
          conflictingActivity
            ? `This schedule overlaps “${conflictingActivity.title}”${conflictTime ? ` (${conflictTime})` : ''}.`
            : scheduleErrors.map((error) => error.message).join(' '),
        );
      } else {
        setFeedback(scheduleErrors.map((error) => error.message).join(' '));
      }
      return;
    }

    const result = editingActivity
      ? updateActivity(trip.id, editingActivity.id, activity)
      : addActivity(trip.id, activity);
    if (!result.success) {
      const messages = result.errors?.map((error) => error.message) ?? ['The activity could not be saved.'];
      messages.forEach((message) => form.setError('root', { type: 'validate', message }));
      setFeedback(messages.join(' '));
      return;
    }

    setSelectedDate(values.date);
    setFeedback(editingActivity ? 'Activity changes saved.' : 'Activity added to your day.');
    setEditingActivity(null);
    setFormOpen(false);
    form.reset(emptyActivity(values.date));
  };

  const confirmDelete = () => {
    if (!trip || !activityToDelete) return;
    const result = deleteActivity(trip.id, activityToDelete.id);
    if (!result.success) {
      setFeedback('This activity could not be deleted. Please try again.');
      setActivityToDelete(null);
      return;
    }
    setFeedback(`“${activityToDelete.title}” was removed from your itinerary.`);
    setActivityToDelete(null);
  };

  const moveActivity = (index, direction) => {
    if (!trip) return;
    const reordered = [...selectedActivities];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= reordered.length) return;
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    const result = reorderActivities(trip.id, activeDate, reordered.map((activity) => activity.id));
    setFeedback(result.success ? 'Day order updated.' : 'Activities could not be reordered.');
  };

  if (!hydrated) {
    return (
      <div className={styles.page} aria-busy="true">
        <p className={styles.loading}>Opening your itinerary…</p>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className={styles.page}>
        <section className={styles.notFound} aria-labelledby="itinerary-not-found">
          <span className={styles.heroIcon}><Compass size={24} aria-hidden="true" /></span>
          <p className={styles.eyebrow}>JOURNEY NOT FOUND</p>
          <h1 id="itinerary-not-found">This trip isn’t in your saved journeys.</h1>
          <p>It may have been removed, or the link may be out of date.</p>
          <Link className={styles.primaryLink} href="/trips"><ArrowLeft size={16} aria-hidden="true" /> Back to trips</Link>
        </section>
      </div>
    );
  }

  if (!validTripDates) {
    return (
      <div className={styles.page}>
        <section className={styles.notFound} aria-labelledby="itinerary-dates-invalid">
          <span className={styles.heroIcon}><CalendarDays size={24} aria-hidden="true" /></span>
          <p className={styles.eyebrow}>DATES NEED ATTENTION</p>
          <h1 id="itinerary-dates-invalid">{trip.name}</h1>
          <p>Set a valid trip date range before creating a day-by-day itinerary.</p>
          <div className={styles.notFoundLinks}>
            <Link className={styles.secondaryLink} href="/trip-planner"><ArrowLeft size={16} aria-hidden="true" /> Trip planner</Link>
            <Link className={styles.primaryLink} href="/trips">Back to trips <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    );
  }

  const selectedDay = formatDay(activeDate);
  const activityCount = normalizedActivities.length;

  return (
    <div className={styles.page}>
      <nav className={styles.breadcrumbs} aria-label="Trip navigation">
        <Link href="/trip-planner"><ArrowLeft size={15} aria-hidden="true" /> Trip planner</Link>
        <span aria-hidden="true">/</span>
        <Link href="/trips">All trips</Link>
      </nav>

      <header className={styles.tripHero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>YOUR JOURNEY, DAY BY DAY</p>
          <h1>{trip.name}</h1>
          <p className={styles.destination}><MapPin size={15} aria-hidden="true" /> {trip.destination}</p>
          <div className={styles.tripDetails}>
            <span><CalendarDays size={16} aria-hidden="true" /> {tripDateRange}</span>
            <span><Users size={16} aria-hidden="true" /> {trip.travelers} {trip.travelers === 1 ? 'traveler' : 'travelers'}</span>
            <span><Clock3 size={16} aria-hidden="true" /> {days.length} {days.length === 1 ? 'day' : 'days'}</span>
          </div>
          <p className={styles.summary}>{activityCount} {activityCount === 1 ? 'activity' : 'activities'} planned across your journey</p>
        </div>
        <div className={styles.heroImage}>
          {tripImage ? (
            <Image
              src={tripImage.image}
              alt={`${tripImage.name} destination`}
              fill
              priority
              sizes="(max-width: 760px) 100vw, 42vw"
            />
          ) : (
            <div className={styles.imageFallback} aria-label="No destination image available">
              <Compass size={34} strokeWidth={1.3} aria-hidden="true" />
            </div>
          )}
          <span className={styles.imageCaption}>A WAYPOINT TO REMEMBER</span>
        </div>
      </header>

      <section className={styles.workspace} aria-labelledby="itinerary-title">
        <div className={styles.workspaceHeading}>
          <div>
            <p className={styles.eyebrow}>THE DAILY EDITION</p>
            <h2 id="itinerary-title">Your itinerary <em>unfolds.</em></h2>
          </div>
          <Button
            type="button"
            color="forest"
            leftSection={<Plus size={16} aria-hidden="true" />}
            onClick={beginAddActivity}
          >
            Add activity
          </Button>
        </div>

        <div className={styles.dayLayout}>
          <nav className={styles.dayNavigation} aria-label="Choose an itinerary day">
            {days.map((date, index) => {
              const day = formatDay(date);
              const count = activitiesByDate[date]?.length ?? 0;
              return (
                <button
                  type="button"
                  key={date}
                  className={`${styles.dayButton} ${selectedDate === date ? styles.dayButtonActive : ''}`}
                  aria-current={activeDate === date ? 'date' : undefined}
                  aria-label={`Day ${index + 1}, ${day.fullDate}, ${count} ${count === 1 ? 'activity' : 'activities'}`}
                  onClick={() => setSelectedDate(date)}
                >
                  <span className={styles.dayNumber}>DAY {String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.dayWeekday}>{day.weekday}</span>
                  <span className={styles.dayShortDate}>{day.shortDate}</span>
                  <span className={styles.dayActivityCount}>{count} {count === 1 ? 'plan' : 'plans'}</span>
                </button>
              );
            })}
          </nav>

          <div className={styles.dayContent}>
            <header className={styles.dayHeading}>
              <div>
                <p className={styles.eyebrow}>DAY {String(dayIndex + 1).padStart(2, '0')} OF {String(days.length).padStart(2, '0')}</p>
                <h3>{selectedDay.weekday}, <em>{selectedDay.shortDate}</em></h3>
              </div>
              <span className={styles.dayCount}>{selectedActivities.length} {selectedActivities.length === 1 ? 'activity' : 'activities'}</span>
            </header>

            {formOpen && (
              <section className={styles.activityFormPanel} aria-labelledby="activity-form-title">
                <div className={styles.formHeading}>
                  <div>
                    <p className={styles.eyebrow}>{editingActivity ? 'REFINE THE PLAN' : 'ADD A MOMENT'}</p>
                    <h4 id="activity-form-title">{editingActivity ? 'Edit activity' : 'New activity'}</h4>
                  </div>
                  <button
                    type="button"
                    className={styles.closeFormButton}
                    onClick={resetActivityForm}
                    aria-label="Close activity form"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <form className={styles.activityForm} onSubmit={form.handleSubmit(onSubmit)} noValidate>
                  <TextInput
                    label="Activity title"
                    placeholder="A moment worth making time for"
                    autoComplete="off"
                    {...form.register('title')}
                    error={form.formState.errors.title?.message}
                    required
                  />
                  <div className={styles.formGrid}>
                    <TextInput
                      label="Category"
                      placeholder="Culture, dining, outdoors…"
                      {...form.register('category')}
                      error={form.formState.errors.category?.message}
                    />
                    <TextInput
                      label="Location"
                      placeholder="Neighborhood or venue"
                      {...form.register('location')}
                      error={form.formState.errors.location?.message}
                    />
                  </div>
                  <div className={styles.formGrid}>
                    <TextInput
                      type="date"
                      label="Date"
                      min={trip.startDate}
                      max={trip.endDate}
                      {...form.register('date')}
                      error={form.formState.errors.date?.message}
                      required
                    />
                    <div className={styles.timeFields}>
                      <TextInput
                        type="time"
                        label="Start time"
                        {...form.register('startTime')}
                        error={form.formState.errors.startTime?.message}
                      />
                      <TextInput
                        type="time"
                        label="End time"
                        {...form.register('endTime')}
                        error={form.formState.errors.endTime?.message}
                      />
                    </div>
                  </div>
                  <Textarea
                    label="Notes"
                    placeholder="Details to remember for the day"
                    minRows={2}
                    maxRows={5}
                    autosize
                    {...form.register('notes')}
                    error={form.formState.errors.notes?.message}
                  />
                  {form.formState.errors.root?.message && (
                    <p className={styles.formError} role="alert">{form.formState.errors.root.message}</p>
                  )}
                  <div className={styles.formActions}>
                    <Button type="submit" color="forest" leftSection={<Check size={16} aria-hidden="true" />}>
                      {editingActivity ? 'Save activity' : 'Add to itinerary'}
                    </Button>
                    <Button type="button" variant="subtle" color="forest" onClick={resetActivityForm}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </section>
            )}

            {selectedActivities.length > 0 ? (
              <ol className={styles.activityList} aria-label={`Activities for ${selectedDay.fullDate}`}>
                {selectedActivities.map((activity, index) => (
                  <li className={styles.activityItem} key={activity.id}>
                    <span className={styles.timelineMarker} aria-hidden="true" />
                    <article className={styles.activityCard}>
                      <div className={styles.activityMain}>
                        <div className={styles.activityTitleRow}>
                          <div>
                            {activity.category && <p className={styles.activityCategory}>{activity.category}</p>}
                            <h4>{activity.title || 'Untitled activity'}</h4>
                          </div>
                          {formatActivityTime(activity) && (
                            <span className={styles.activityTime}>
                              <Clock3 size={14} aria-hidden="true" /> {formatActivityTime(activity)}
                            </span>
                          )}
                        </div>
                        {activity.location && (
                          <p className={styles.activityLocation}><MapPin size={14} aria-hidden="true" /> {activity.location}</p>
                        )}
                        {activity.notes && <p className={styles.activityNotes}>{activity.notes}</p>}
                      </div>
                      <div className={styles.activityActions} aria-label={`Actions for ${activity.title || 'untitled activity'}`}>
                        <button
                          type="button"
                          className={styles.iconButton}
                          onClick={() => moveActivity(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${activity.title || 'activity'} up`}
                        >
                          <MoveUp size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={styles.iconButton}
                          onClick={() => moveActivity(index, 1)}
                          disabled={index === selectedActivities.length - 1}
                          aria-label={`Move ${activity.title || 'activity'} down`}
                        >
                          <MoveDown size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={styles.iconButton}
                          onClick={() => beginEditActivity(activity)}
                          aria-label={`Edit ${activity.title || 'activity'}`}
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className={`${styles.iconButton} ${styles.deleteIconButton}`}
                          onClick={() => setActivityToDelete(activity)}
                          aria-label={`Delete ${activity.title || 'activity'}`}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  </li>
                ))}
              </ol>
            ) : (
              <div className={styles.emptyDay}>
                <span className={styles.emptyDayIcon}><CalendarDays size={22} strokeWidth={1.4} aria-hidden="true" /></span>
                <h4>A day with room to wander.</h4>
                <p>Nothing is planned for {selectedDay.weekday.toLowerCase()} yet. Add a moment when you’re ready.</p>
                <Button type="button" variant="default" leftSection={<Plus size={15} aria-hidden="true" />} onClick={beginAddActivity}>
                  Add an activity
                </Button>
              </div>
            )}

            <div className={styles.dayControls}>
              <button
                type="button"
                className={styles.dayStep}
                onClick={() => setSelectedDate(days[dayIndex - 1])}
                disabled={dayIndex <= 0}
              >
                <ArrowLeft size={15} aria-hidden="true" /> Previous day
              </button>
              <button
                type="button"
                className={styles.dayStep}
                onClick={() => setSelectedDate(days[dayIndex + 1])}
                disabled={dayIndex >= days.length - 1}
              >
                Next day <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <p className={styles.feedback} role="status" aria-live="polite">{feedback}</p>

      <dialog
        ref={deleteDialogRef}
        className={styles.deleteDialog}
        aria-labelledby="delete-activity-title"
        aria-describedby="delete-activity-description"
        onCancel={(event) => {
          event.preventDefault();
          setActivityToDelete(null);
        }}
      >
        {activityToDelete && (
          <>
            <p className={styles.eyebrow}>PLEASE CONFIRM</p>
            <h2 id="delete-activity-title">Remove this moment?</h2>
            <p id="delete-activity-description">
              “{activityToDelete.title}” will be removed from this trip. This action cannot be undone.
            </p>
            <div className={styles.dialogActions}>
              <Button type="button" variant="default" onClick={() => setActivityToDelete(null)}>Keep activity</Button>
              <Button type="button" color="red" leftSection={<Trash2 size={15} aria-hidden="true" />} onClick={confirmDelete}>
                Delete activity
              </Button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
