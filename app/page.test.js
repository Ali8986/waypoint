import { defaultTrips, destinations } from '../lib/data';
import { filterAndSortDestinations } from '../lib/explore';
import { useWaypointStore } from '../lib/store';
import {
  addDestinationToTrip,
  getTripDestinationSlugs,
  getTripStatus,
  isValidTripDate,
} from '../lib/trips';

describe('Waypoint travel data', () => {
  beforeEach(() => {
    useWaypointStore.setState({
      wishlist: ['kyoto', 'bali'],
      trips: defaultTrips,
      profile: {
        name: 'Alicia Harrow',
        email: 'alicia@waypoint.com',
        location: 'Lisbon, Portugal',
        currency: 'USD',
        theme: 'light',
        travelStyles: ['Culture', 'Foodie', 'Wellness'],
      },
    });
  });

  it('includes curated destinations for discovery', () => {
    expect(destinations.length).toBeGreaterThanOrEqual(5);
    expect(destinations[0].name).toBe('Kyoto');
  });

  it('manages wishlist and trip state', () => {
    useWaypointStore.getState().toggleWishlist('lisbon');
    expect(useWaypointStore.getState().wishlist).toContain('lisbon');

    useWaypointStore.getState().addTrip({
      id: 'trip-omaha',
      name: 'Lisbon City Break',
      destination: 'Lisbon',
      slug: 'lisbon',
      startDate: '2026-10-01',
      endDate: '2026-10-05',
      travelers: 2,
      notes: 'Food, museums, and neighborhoods.',
      activities: [],
    });

    expect(useWaypointStore.getState().trips[0].name).toBe('Lisbon City Break');
  });

  it('combines Explore filters and sorts the matching destinations', () => {
    const matches = filterAndSortDestinations(destinations, {
      query: '',
      category: 'adventure',
      style: 'Adventure',
      season: 'summer',
      budget: 'over-175',
      sort: 'cost-low',
    });

    expect(matches.map((destination) => destination.slug)).toEqual(['banff']);
  });

  it('searches destination details and sorts alphabetically', () => {
    const matches = filterAndSortDestinations(destinations, {
      query: 'temple',
      category: 'all',
      style: 'all',
      season: 'all',
      budget: 'all',
      sort: 'name',
    });

    expect(matches.map((destination) => destination.slug)).toEqual(['kyoto']);
  });

  it('adds a destination to an existing trip without replacing its current places', () => {
    const trip = defaultTrips[0];
    const updated = addDestinationToTrip(trip, destinations[2], destinations);

    expect(updated.destinations).toEqual(['kyoto', 'lisbon']);
    expect(updated.destination).toBe('Kyoto · Lisbon');
    expect(updated.slug).toBe('kyoto');
    expect(getTripDestinationSlugs(trip)).toEqual(['kyoto']);
  });

  it('prevents a destination from being added to the same trip twice', () => {
    expect(addDestinationToTrip(defaultTrips[0], destinations[0], destinations)).toBeNull();
  });

  it('validates trip calendar dates and reports date-based trip status', () => {
    expect(isValidTripDate('2026-02-28')).toBe(true);
    expect(isValidTripDate('2026-02-30')).toBe(false);
    expect(isValidTripDate('2026-2-03')).toBe(false);

    const now = new Date('2026-11-21T12:00:00');
    expect(getTripStatus({
      startDate: '2026-11-22',
      endDate: '2026-11-25',
    }, now)).toBe('upcoming');
    expect(getTripStatus({
      startDate: '2026-11-20',
      endDate: '2026-11-22',
    }, now)).toBe('in-progress');
    expect(getTripStatus({
      startDate: '2026-11-15',
      endDate: '2026-11-20',
    }, now)).toBe('past');
    expect(getTripStatus({
      startDate: '2026-11-25',
      endDate: '2026-11-22',
    }, now)).toBe('dates-to-confirm');
  });
});
