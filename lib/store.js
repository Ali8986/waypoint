import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { defaultTrips, originalProfile } from './data';
import {
  addActivityToTrip,
  deleteActivityFromTrip,
  getOutOfRangeActivities,
  isValidTripDate,
  reorderActivitiesInTrip,
  updateActivityInTrip,
} from './trips';

let activityIdFallbackCounter = 0;

function createActivityId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return `activity-${globalThis.crypto.randomUUID()}`;
  }

  activityIdFallbackCounter += 1;
  return `activity-${Date.now().toString(36)}-${activityIdFallbackCounter.toString(36)}`;
}

const createInitialState = () => ({
  wishlist: ['kyoto', 'bali'],
  trips: defaultTrips,
  profile: originalProfile,
  theme: 'light',
  currency: 'USD',
});

export const useWaypointStore = create(
  persist(
    (set, get) => ({
      ...createInitialState(),
      toggleWishlist: (slug) =>
        set((state) => ({
          wishlist: state.wishlist.includes(slug)
            ? state.wishlist.filter((item) => item !== slug)
            : [...state.wishlist, slug],
        })),
      addTrip: (trip) =>
        set((state) => ({
          trips: [trip, ...state.trips],
        })),
      updateTrip: (tripId, updates) => {
        let result = false;

        set((state) => {
          const currentTrip = state.trips.find((trip) => trip.id === tripId);
          if (!currentTrip) return state;

          const nextTrip = { ...currentTrip, ...updates };
          const dateRangeChanged = nextTrip.startDate !== currentTrip.startDate
            || nextTrip.endDate !== currentTrip.endDate;

          if (dateRangeChanged) {
            if (
              !isValidTripDate(nextTrip.startDate)
              || !isValidTripDate(nextTrip.endDate)
              || nextTrip.endDate < nextTrip.startDate
            ) {
              result = {
                success: false,
                reason: 'invalid-trip-dates',
                activities: [],
              };
              return state;
            }

            const outOfRangeActivities = getOutOfRangeActivities(
              currentTrip,
              nextTrip.startDate,
              nextTrip.endDate,
            );
            if (outOfRangeActivities.length > 0) {
              result = {
                success: false,
                reason: 'activities-outside-trip-dates',
                activities: outOfRangeActivities,
              };
              return state;
            }
          }

          result = { success: true };
          return {
            trips: state.trips.map((trip) => (trip.id === tripId ? nextTrip : trip)),
          };
        });

        return result;
      },
      addActivity: (tripId, activity) => {
        let result = { success: false, reason: 'trip-not-found' };

        set((state) => {
          const trip = state.trips.find((item) => item.id === tripId);
          if (!trip) return state;

          const activityWithId = {
            ...activity,
            id: activity?.id || createActivityId(),
          };
          const outcome = addActivityToTrip(trip, activityWithId);
          if (!outcome.success) {
            result = outcome;
            return state;
          }

          result = { success: true, activityId: outcome.activity.id };
          return {
            trips: state.trips.map((item) => (item.id === tripId ? outcome.trip : item)),
          };
        });

        return result;
      },
      updateActivity: (tripId, activityId, updates) => {
        let result = { success: false, reason: 'trip-not-found' };

        set((state) => {
          const trip = state.trips.find((item) => item.id === tripId);
          if (!trip) return state;

          const outcome = updateActivityInTrip(trip, activityId, updates);
          if (!outcome.success) {
            result = outcome;
            return state;
          }

          result = { success: true, activityId: outcome.activity.id };
          return {
            trips: state.trips.map((item) => (item.id === tripId ? outcome.trip : item)),
          };
        });

        return result;
      },
      deleteActivity: (tripId, activityId) => {
        let result = { success: false, reason: 'trip-not-found' };

        set((state) => {
          const trip = state.trips.find((item) => item.id === tripId);
          if (!trip) return state;

          const outcome = deleteActivityFromTrip(trip, activityId);
          if (!outcome.success) {
            result = outcome;
            return state;
          }

          result = { success: true };
          return {
            trips: state.trips.map((item) => (item.id === tripId ? outcome.trip : item)),
          };
        });

        return result;
      },
      reorderActivities: (tripId, date, activityIds) => {
        let result = { success: false, reason: 'trip-not-found' };

        set((state) => {
          const trip = state.trips.find((item) => item.id === tripId);
          if (!trip) return state;

          const outcome = reorderActivitiesInTrip(trip, date, activityIds);
          if (!outcome.success) {
            result = outcome;
            return state;
          }

          result = { success: true };
          return {
            trips: state.trips.map((item) => (item.id === tripId ? outcome.trip : item)),
          };
        });

        return result;
      },
      deleteTrip: (tripId) =>
        set((state) => ({
          trips: state.trips.filter((trip) => trip.id !== tripId),
        })),
      setProfile: (updates) =>
        set((state) => ({
          profile: { ...state.profile, ...updates },
        })),
      setTheme: (theme) => set({ theme }),
      setCurrency: (currency) => set({ currency }),
      getTripById: (tripId) => get().trips.find((trip) => trip.id === tripId),
    }),
    {
      name: 'waypoint-store',
      storage: createJSONStorage(() => ({
        getItem: (key) => {
          if (typeof window === 'undefined') {
            return null;
          }
          return localStorage.getItem(key);
        },
        setItem: (key, value) => {
          if (typeof window !== 'undefined') {
            localStorage.setItem(key, value);
          }
        },
        removeItem: (key) => {
          if (typeof window !== 'undefined') {
            localStorage.removeItem(key);
          }
        },
      })),
      partialize: (state) => ({
        wishlist: state.wishlist,
        trips: state.trips,
        profile: state.profile,
        theme: state.theme,
        currency: state.currency,
      }),
    },
  ),
);
