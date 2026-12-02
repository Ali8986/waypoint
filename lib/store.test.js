import { defaultTrips, destinations } from './data';
import { useWaypointStore } from './store';
import { addDestinationToTrip } from './trips';

const kyotoTripId = 'trip-kyoto-spring';

describe('itinerary Zustand operations', () => {
  beforeEach(() => {
    useWaypointStore.setState({
      trips: defaultTrips.map((trip) => ({
        ...trip,
        activities: trip.activities.map((activity) => ({ ...activity })),
      })),
    });
    localStorage.removeItem('waypoint-store');
  });

  it('adds canonical activities, normalizes legacy entries, and persists the trip', () => {
    const result = useWaypointStore.getState().addActivity(kyotoTripId, {
      id: 'new-activity',
      date: '2026-04-12',
      title: 'Garden visit',
      category: 'Culture',
      location: 'Kyoto',
      startTime: '13:00',
      endTime: '14:00',
      notes: 'Meet at the entrance.',
      customField: 'kept',
    });
    const trip = useWaypointStore.getState().getTripById(kyotoTripId);
    const persisted = JSON.parse(localStorage.getItem('waypoint-store'));

    expect(result.success).toBe(true);
    expect(result.activityId).toBe('new-activity');
    expect(trip.activities.find((activity) => activity.id === result.activityId)).toMatchObject({
      id: 'new-activity',
      date: '2026-04-12',
      order: 2,
      customField: 'kept',
    });
    expect(trip.activities.find((activity) => activity.id === 'a1')).toMatchObject({
      date: '2026-04-12',
      startTime: '08:00',
      notes: 'Early start for fewer crowds.',
    });
    expect(trip.activities[0]).not.toHaveProperty('day');
    expect(trip.activities[0]).not.toHaveProperty('time');
    expect(persisted.state.trips.find((item) => item.id === kyotoTripId).activities)
      .toEqual(trip.activities);
  });

  it('generates an activity ID once when one is not supplied', () => {
    const result = useWaypointStore.getState().addActivity(kyotoTripId, {
      date: '2026-04-14',
      title: 'Tea room',
    });
    const activityId = result.activityId;
    const normalizedAgain = useWaypointStore.getState().getTripById(kyotoTripId).activities
      .find((activity) => activity.id === activityId);

    expect(result.success).toBe(true);
    expect(activityId).toBeTruthy();
    expect(normalizedAgain.id).toBe(activityId);
  });

  it('rejects invalid or overlapping activities without changing the trip', () => {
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
    const before = useWaypointStore.getState().getTripById(kyotoTripId);
    const result = useWaypointStore.getState().addActivity(kyotoTripId, {
      id: 'overlapping-activity',
      date: '2026-04-12',
      title: 'Overlapping visit',
      startTime: '08:30',
      endTime: '09:30',
    });
    const after = useWaypointStore.getState().getTripById(kyotoTripId);

    expect(result.success).toBe(false);
    expect(result.errors.some((error) => error.message.includes('overlaps'))).toBe(true);
    expect(after).toEqual(before);
  });

  it('updates and deletes activities immutably while preserving unknown fields', () => {
    useWaypointStore.setState({
      trips: useWaypointStore.getState().trips.map((trip) => (
        trip.id === kyotoTripId
          ? {
            ...trip,
            activities: trip.activities.map((activity) => (
              activity.id === 'a1'
                ? { ...activity, customField: { source: 'legacy' } }
                : activity
            )),
          }
          : trip
      )),
    });

    const tripBefore = useWaypointStore.getState().getTripById(kyotoTripId);
    const updated = useWaypointStore.getState().updateActivity(kyotoTripId, 'a1', {
      title: 'Fushimi Inari at dawn',
      notes: 'Bring water.',
    });
    const afterUpdate = useWaypointStore.getState().getTripById(kyotoTripId);

    expect(updated.success).toBe(true);
    expect(afterUpdate.activities.find((activity) => activity.id === 'a1')).toMatchObject({
      title: 'Fushimi Inari at dawn',
      notes: 'Bring water.',
      customField: { source: 'legacy' },
      date: '2026-04-12',
    });

    const deleted = useWaypointStore.getState().deleteActivity(kyotoTripId, 'a2');
    const afterDelete = useWaypointStore.getState().getTripById(kyotoTripId);
    expect(deleted.success).toBe(true);
    expect(afterDelete.activities.some((activity) => activity.id === 'a2')).toBe(false);
    expect(afterDelete.notes).toBe(tripBefore.notes);
  });

  it('reorders activities within a date and prevents cross-day reordering', () => {
    const accepted = useWaypointStore.getState().reorderActivities(
      kyotoTripId,
      '2026-04-12',
      ['a2', 'a1'],
    );
    const tripAfterReorder = useWaypointStore.getState().getTripById(kyotoTripId);
    const rejected = useWaypointStore.getState().reorderActivities(
      kyotoTripId,
      '2026-04-12',
      ['a1', 'a3'],
    );

    expect(accepted.success).toBe(true);
    expect(tripAfterReorder.activities.filter((activity) => activity.date === '2026-04-12')
      .map(({ id, order }) => [id, order])).toEqual([['a2', 0], ['a1', 1]]);
    expect(rejected.success).toBe(false);
    expect(useWaypointStore.getState().getTripById(kyotoTripId).activities).toEqual(
      tripAfterReorder.activities,
    );
  });

  it('blocks trip date changes that would exclude scheduled activities', () => {
    const before = useWaypointStore.getState().getTripById(kyotoTripId);
    const rejected = useWaypointStore.getState().updateTrip(kyotoTripId, {
      endDate: '2026-04-12',
    });
    const afterRejectedUpdate = useWaypointStore.getState().getTripById(kyotoTripId);
    const accepted = useWaypointStore.getState().updateTrip(kyotoTripId, {
      name: 'Kyoto itinerary revised',
      endDate: '2026-04-13',
    });
    const afterAcceptedUpdate = useWaypointStore.getState().getTripById(kyotoTripId);

    expect(rejected).toMatchObject({
      success: false,
      reason: 'activities-outside-trip-dates',
    });
    expect(rejected.activities.map((activity) => activity.id)).toEqual(['a3']);
    expect(afterRejectedUpdate).toEqual(before);
    expect(accepted.success).toBe(true);
    expect(afterAcceptedUpdate.name).toBe('Kyoto itinerary revised');
    expect(afterAcceptedUpdate.activities).toEqual(before.activities);
  });

  it('preserves activities through trip edits and destination additions', () => {
    const before = useWaypointStore.getState().getTripById(kyotoTripId);
    useWaypointStore.getState().updateTrip(kyotoTripId, { name: 'Edited title' });
    const edited = useWaypointStore.getState().getTripById(kyotoTripId);
    const withDestination = addDestinationToTrip(edited, destinations[2], destinations);
    const destinationUpdate = useWaypointStore.getState().updateTrip(kyotoTripId, withDestination);
    const storedWithDestination = useWaypointStore.getState().getTripById(kyotoTripId);

    expect(edited.name).toBe('Edited title');
    expect(edited.activities).toEqual(before.activities);
    expect(withDestination.activities).toEqual(before.activities);
    expect(withDestination.destinations).toEqual(['kyoto', 'lisbon']);
    expect(withDestination.name).toBe('Edited title');
    expect(destinationUpdate.success).toBe(true);
    expect(storedWithDestination.activities).toEqual(before.activities);
    expect(storedWithDestination.destinations).toEqual(['kyoto', 'lisbon']);
  });
});
