import { defaultTrips } from './data';
import {
  addDaysToTripDate,
  detectActivityOverlaps,
  getDateForTripDay,
  getOutOfRangeActivities,
  groupActivitiesByDate,
  isActivityDateInTrip,
  isValidActivityOrder,
  isValidActivityTime,
  normalizeTripActivities,
  normalizeTripActivitiesFromTrip,
  reorderActivitiesInTrip,
  sortActivities,
  validateActivitySchedule,
} from './trips';

describe('itinerary date and activity helpers', () => {
  it('normalizes the seeded Kyoto and Bali legacy activities without changing their IDs or notes', () => {
    const kyoto = normalizeTripActivitiesFromTrip(defaultTrips[0]);
    const bali = normalizeTripActivitiesFromTrip(defaultTrips[1]);

    expect(kyoto).toMatchObject([
      {
        id: 'a1',
        date: '2026-04-12',
        title: 'Fushimi Inari shrine walk',
        startTime: '08:00',
        notes: 'Early start for fewer crowds.',
        order: 0,
      },
      {
        id: 'a2',
        date: '2026-04-12',
        title: 'Kaiseki dinner',
        startTime: '19:30',
        notes: 'Try a seasonal tasting menu.',
        order: 1,
      },
      {
        id: 'a3',
        date: '2026-04-13',
        title: 'Arashiyama bamboo stroll',
        startTime: '09:00',
        notes: 'Keep the pace relaxed.',
        order: 0,
      },
    ]);
    expect(bali).toMatchObject([
      { id: 'b1', date: '2026-06-04', startTime: '06:30', order: 0 },
      { id: 'b2', date: '2026-06-05', startTime: '11:00', order: 0 },
    ]);
    expect(kyoto[0]).not.toHaveProperty('day');
    expect(kyoto[0]).not.toHaveProperty('time');
    expect(kyoto[0]).not.toHaveProperty('category');
    expect(kyoto[0]).not.toHaveProperty('location');
    expect(kyoto[0]).not.toHaveProperty('endTime');
  });

  it('keeps normalized IDs deterministic and preserves unknown activity fields', () => {
    const trip = {
      ...defaultTrips[0],
      activities: [
        { day: 1, title: 'Walk', time: '10:00', notes: 'Keep this', privateData: 'preserve' },
        { id: 'same', day: 1, title: 'Second' },
        { id: 'same', day: 1, title: 'Third' },
      ],
    };

    const first = normalizeTripActivitiesFromTrip(trip);
    const second = normalizeTripActivities(first, trip);

    expect(first.map((activity) => activity.id)).toEqual([
      'activity-trip-kyoto-spring-1',
      'same',
      'same-2',
    ]);
    expect(second).toEqual(first);
    expect(first[0]).toMatchObject({
      date: '2026-04-12',
      startTime: '10:00',
      notes: 'Keep this',
      privateData: 'preserve',
    });
  });

  it('handles missing, malformed, and partial activity arrays safely', () => {
    expect(normalizeTripActivitiesFromTrip({ ...defaultTrips[0], activities: undefined })).toEqual([]);
    expect(normalizeTripActivitiesFromTrip({ ...defaultTrips[0], activities: 'not-an-array' })).toEqual([]);
    expect(normalizeTripActivities([null, 'bad', { title: 'No date' }], defaultTrips[0])).toMatchObject([
      { id: 'activity-trip-kyoto-spring-3', title: 'No date', date: null, order: 0 },
    ]);
  });

  it('converts trip-day offsets using calendar-safe UTC dates', () => {
    expect(addDaysToTripDate('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDaysToTripDate('2024-12-31', 1)).toBe('2025-01-01');
    expect(getDateForTripDay('2026-04-12', 1)).toBe('2026-04-12');
    expect(getDateForTripDay('2026-04-12', 7)).toBe('2026-04-18');
    expect(getDateForTripDay('2026-04-12', 0)).toBeNull();
    expect(addDaysToTripDate('2026-02-30', 1)).toBeNull();
  });

  it('includes both trip boundary dates and identifies activities outside a changed range', () => {
    const trip = defaultTrips[0];
    expect(isActivityDateInTrip({ date: trip.startDate }, trip)).toBe(true);
    expect(isActivityDateInTrip({ date: trip.endDate }, trip)).toBe(true);
    expect(isActivityDateInTrip({ date: '2026-04-11' }, trip)).toBe(false);
    expect(getOutOfRangeActivities(trip, '2026-04-12', '2026-04-12').map(({ id }) => id))
      .toEqual(['a3']);
    expect(isActivityDateInTrip({ date: '2026-04-30' }, { ...trip, startDate: 'invalid' })).toBe(false);
  });

  it('validates activity time formats and end-after-start rules', () => {
    expect(isValidActivityTime('00:00')).toBe(true);
    expect(isValidActivityTime('23:59')).toBe(true);
    expect(isValidActivityTime('24:00')).toBe(false);
    expect(isValidActivityTime('12:60')).toBe(false);
    expect(isValidActivityTime('9:30')).toBe(false);

    expect(validateActivitySchedule({
      id: 'invalid-time',
      date: '2026-04-12',
      title: 'Invalid time',
      startTime: '24:00',
    }, defaultTrips[0]).map(({ field }) => field)).toContain('startTime');
    expect(validateActivitySchedule({
      id: 'reverse-time',
      date: '2026-04-12',
      title: 'Reverse time',
      startTime: '12:00',
      endTime: '11:59',
    }, defaultTrips[0])).toContainEqual({
      field: 'endTime',
      message: 'End time must be after start time.',
    });
  });

  it('detects same-day overlaps but permits adjacent or different-day schedules', () => {
    const activities = [
      { id: 'a', date: '2026-04-12', startTime: '09:00', endTime: '10:30' },
      { id: 'b', date: '2026-04-12', startTime: '10:00', endTime: '11:00' },
      { id: 'c', date: '2026-04-12', startTime: '11:00', endTime: '12:00' },
      { id: 'd', date: '2026-04-13', startTime: '09:30', endTime: '10:00' },
    ];

    expect(detectActivityOverlaps(activities)).toEqual([
      { date: '2026-04-12', firstId: 'a', secondId: 'b' },
    ]);
    expect(validateActivitySchedule(activities[1], defaultTrips[0], [activities[0]])).toContainEqual({
      field: 'startTime',
      message: 'This activity overlaps another scheduled activity.',
    });
    expect(validateActivitySchedule(activities[2], defaultTrips[0], [activities[1]])).toEqual([]);
  });

  it('sorts by date, order, and time, and groups by canonical date', () => {
    const activities = [
      { id: 'later', date: '2026-04-12', order: 1, startTime: '19:00' },
      { id: 'first-time', date: '2026-04-12', order: 0, startTime: '09:00' },
      { id: 'earlier-time', date: '2026-04-12', order: 0, startTime: '08:00' },
      { id: 'next-day', date: '2026-04-13', order: 0, startTime: '07:00' },
    ];

    expect(sortActivities(activities).map(({ id }) => id))
      .toEqual(['earlier-time', 'first-time', 'later', 'next-day']);
    expect(Object.keys(groupActivitiesByDate(activities))).toEqual(['2026-04-12', '2026-04-13']);
    expect(groupActivitiesByDate([activities[0], activities[1]], defaultTrips[0])['2026-04-12'])
      .toHaveLength(2);
  });

  it('validates numeric unique ordering within each day', () => {
    expect(isValidActivityOrder([
      { date: '2026-04-12', order: 0 },
      { date: '2026-04-12', order: 1 },
      { date: '2026-04-13', order: 0 },
    ])).toBe(true);
    expect(isValidActivityOrder([
      { date: '2026-04-12', order: 0 },
      { date: '2026-04-12', order: 0 },
    ])).toBe(false);
    expect(isValidActivityOrder([{ date: '2026-04-12', order: -1 }])).toBe(false);
  });

  it('rejects reordering that mixes dates or omits activities on the selected day', () => {
    const trip = defaultTrips[0];
    const accepted = reorderActivitiesInTrip(trip, '2026-04-12', ['a2', 'a1']);
    const rejected = reorderActivitiesInTrip(trip, '2026-04-12', ['a1', 'a3']);

    expect(accepted.success).toBe(true);
    expect(accepted.trip.activities.filter((activity) => activity.date === '2026-04-12')
      .map(({ id, order }) => [id, order])).toEqual([['a2', 0], ['a1', 1]]);
    expect(rejected.success).toBe(false);
    expect(trip.activities[0]).toHaveProperty('day', 1);
  });
});
