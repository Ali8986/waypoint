import { createElement } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { vi } from 'vitest';

import { TripItinerary } from './TripItinerary';
import { defaultTrips } from '@/lib/data';
import { useWaypointStore } from '@/lib/store';

const kyotoTripId = 'trip-kyoto-spring';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
Object.defineProperty(document, 'fonts', {
  configurable: true,
  value: {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  },
});
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = vi.fn(function showModal() {
    this.setAttribute('open', '');
  });
  HTMLDialogElement.prototype.close = vi.fn(function close() {
    this.removeAttribute('open');
  });
}

function renderItinerary(tripId = kyotoTripId) {
  return render(
    createElement(
      MantineProvider,
      null,
      createElement(TripItinerary, { tripId }),
    ),
  );
}

describe('TripItinerary workspace', () => {
  beforeEach(() => {
    localStorage.removeItem('waypoint-store');
    useWaypointStore.setState({
      trips: defaultTrips.map((trip) => ({
        ...trip,
        activities: trip.activities.map((activity) => ({ ...activity })),
      })),
    });
  });

  it('shows legacy activities on their calendar dates and supports day navigation', async () => {
    renderItinerary();

    expect(await screen.findByRole('heading', { name: 'Kyoto Slow Travel' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Fushimi Inari shrine walk' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Kaiseki dinner' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Day 2,/ }));
    expect(await screen.findByRole('heading', { name: 'Arashiyama bamboo stroll' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Fushimi Inari shrine walk' })).not.toBeInTheDocument();
  });

  it('creates an activity with optional details, then edits it without changing its ID', async () => {
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    fireEvent.click(screen.getByRole('button', { name: 'Add activity' }));
    await screen.findByRole('heading', { name: 'New activity' });

    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'Tea garden visit' } });
    fireEvent.change(screen.getByLabelText(/Category/), { target: { value: 'Culture' } });
    fireEvent.change(screen.getByLabelText(/Location/), { target: { value: 'Higashiyama' } });
    fireEvent.change(screen.getByLabelText(/Date/), { target: { value: '2026-04-12' } });
    fireEvent.change(screen.getByLabelText(/Start time/), { target: { value: '13:00' } });
    fireEvent.change(screen.getByLabelText(/End time/), { target: { value: '14:00' } });
    fireEvent.change(screen.getByLabelText(/Notes/), { target: { value: 'Reserve a quiet table.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to itinerary' }));

    const activityHeading = await screen.findByRole('heading', { name: 'Tea garden visit' });
    const createdTrip = useWaypointStore.getState().getTripById(kyotoTripId);
    const createdActivity = createdTrip.activities.find((activity) => activity.title === 'Tea garden visit');
    expect(createdActivity).toMatchObject({
      date: '2026-04-12',
      category: 'Culture',
      location: 'Higashiyama',
      startTime: '13:00',
      endTime: '14:00',
      notes: 'Reserve a quiet table.',
    });
    expect(createdActivity.id).toBeTruthy();

    useWaypointStore.setState({
      trips: useWaypointStore.getState().trips.map((trip) => (
        trip.id === kyotoTripId
          ? {
            ...trip,
            activities: trip.activities.map((activity) => (
              activity.id === createdActivity.id ? { ...activity, preserved: 'yes' } : activity
            )),
          }
          : trip
      )),
    });

    fireEvent.click(screen.getByRole('button', { name: 'Edit Tea garden visit' }));
    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'Tea garden and tasting' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save activity' }));
    await screen.findByRole('heading', { name: 'Tea garden and tasting' });

    const editedTrip = useWaypointStore.getState().getTripById(kyotoTripId);
    const editedActivity = editedTrip.activities.find((activity) => activity.id === createdActivity.id);
    expect(editedActivity).toMatchObject({
      id: createdActivity.id,
      title: 'Tea garden and tasting',
      preserved: 'yes',
    });
    expect(activityHeading).toBeInTheDocument();
  });

  it('rejects overlapping schedules and reports the conflicting activity', async () => {
    useWaypointStore.setState({
      trips: useWaypointStore.getState().trips.map((trip) => (
        trip.id === kyotoTripId
          ? {
            ...trip,
            activities: trip.activities.map((activity) => (
              activity.id === 'a1' ? { ...activity, endTime: '10:00' } : activity
            )),
          }
          : trip
      )),
    });
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    fireEvent.click(screen.getByRole('button', { name: 'Add activity' }));
    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'Temple visit' } });
    fireEvent.change(screen.getByLabelText(/Date/), { target: { value: '2026-04-12' } });
    fireEvent.change(screen.getByLabelText(/Start time/), { target: { value: '09:00' } });
    fireEvent.change(screen.getByLabelText(/End time/), { target: { value: '11:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to itinerary' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/overlaps “Fushimi Inari shrine walk”/);
    expect(useWaypointStore.getState().getTripById(kyotoTripId).activities)
      .not.toEqual(expect.arrayContaining([expect.objectContaining({ title: 'Temple visit' })]));
  });

  it('creates an unscheduled activity without inventing optional values', async () => {
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    fireEvent.click(screen.getByRole('button', { name: 'Add activity' }));
    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'A slow morning' } });
    fireEvent.change(screen.getByLabelText(/Date/), { target: { value: '2026-04-14' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to itinerary' }));

    await screen.findByRole('heading', { name: 'A slow morning' });
    const saved = useWaypointStore.getState().getTripById(kyotoTripId).activities
      .find((activity) => activity.title === 'A slow morning');
    expect(saved).toMatchObject({ title: 'A slow morning', date: '2026-04-14' });
    expect(saved).not.toHaveProperty('category');
    expect(saved).not.toHaveProperty('location');
    expect(saved).not.toHaveProperty('startTime');
    expect(saved).not.toHaveProperty('endTime');
    expect(saved).not.toHaveProperty('notes');
  });

  it('validates end-before-start and confirms activity deletion', async () => {
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    fireEvent.click(screen.getByRole('button', { name: 'Add activity' }));
    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'Morning walk' } });
    fireEvent.change(screen.getByLabelText(/Date/), { target: { value: '2026-04-12' } });
    fireEvent.change(screen.getByLabelText(/Start time/), { target: { value: '12:00' } });
    fireEvent.change(screen.getByLabelText(/End time/), { target: { value: '11:00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to itinerary' }));

    expect(await screen.findByText('End time must be after the start time.')).toBeInTheDocument();
    expect(useWaypointStore.getState().getTripById(kyotoTripId).activities)
      .not.toEqual(expect.arrayContaining([expect.objectContaining({ title: 'Morning walk' })]));

    fireEvent.click(screen.getByRole('button', { name: 'Delete Kaiseki dinner' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Kaiseki dinner');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete activity' }));

    await waitFor(() => {
      expect(useWaypointStore.getState().getTripById(kyotoTripId).activities)
        .not.toEqual(expect.arrayContaining([expect.objectContaining({ id: 'a2' })]));
    });
  });

  it('rejects activity dates outside the selected trip range', async () => {
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    fireEvent.click(screen.getByRole('button', { name: 'Add activity' }));
    fireEvent.change(screen.getByLabelText(/Activity title/), { target: { value: 'Outside the trip' } });
    fireEvent.change(screen.getByLabelText(/Date/), { target: { value: '2026-04-19' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add to itinerary' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Activity date must be within the trip dates.');
    expect(screen.getByLabelText(/Date/)).toHaveAttribute('aria-invalid', 'true');
    expect(useWaypointStore.getState().getTripById(kyotoTripId).activities)
      .not.toEqual(expect.arrayContaining([expect.objectContaining({ title: 'Outside the trip' })]));
  });

  it('shows a useful not-found route state for an unknown trip ID', async () => {
    renderItinerary('missing-trip');

    expect(await screen.findByRole('heading', { name: 'This trip isn’t in your saved journeys.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to trips' })).toHaveAttribute('href', '/trips');
  });

  it('reorders only the current day using the existing activity operation', async () => {
    renderItinerary();
    await screen.findByRole('heading', { name: 'Kyoto Slow Travel' });
    const activityList = screen.getByRole('list', { name: /Activities for/ });
    const firstActivity = within(activityList).getByRole('heading', { name: 'Fushimi Inari shrine walk' });

    fireEvent.click(screen.getByRole('button', { name: 'Move Fushimi Inari shrine walk down' }));

    await waitFor(() => {
      const activities = useWaypointStore.getState().getTripById(kyotoTripId).activities
        .filter((activity) => activity.date === '2026-04-12');
      expect(activities.map((activity) => activity.id)).toEqual(['a2', 'a1']);
    });
    expect(firstActivity).toBeInTheDocument();
  });
});
