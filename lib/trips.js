export function getTripDestinationSlugs(trip) {
  return [...new Set([...(trip.slug ? [trip.slug] : []), ...(trip.destinations ?? [])])];
}

export function addDestinationToTrip(trip, destination, allDestinations) {
  const slugs = getTripDestinationSlugs(trip);
  if (slugs.includes(destination.slug)) return null;

  const nextSlugs = [...slugs, destination.slug];
  const names = nextSlugs.map(
    (slug) => allDestinations.find((item) => item.slug === slug)?.name ?? slug,
  );

  return {
    ...trip,
    destinations: nextSlugs,
    destination: names.join(' · '),
  };
}

export function isValidTripDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDaysToTripDate(startDate, dayOffset) {
  if (!isValidTripDate(startDate) || !Number.isInteger(dayOffset)) return null;

  const date = new Date(`${startDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + dayOffset);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : null;
}

export function getDateForTripDay(startDate, day) {
  if (!Number.isInteger(day) || day < 1) return null;
  return addDaysToTripDate(startDate, day - 1);
}

function isActivityRecord(activity) {
  return activity !== null && typeof activity === 'object' && !Array.isArray(activity);
}

function uniqueActivityId(activity, trip, index, usedIds) {
  const suppliedId = activity.id === undefined || activity.id === null
    ? ''
    : String(activity.id).trim();
  const tripId = typeof trip?.id === 'string' && trip.id ? trip.id : 'trip';
  const baseId = suppliedId || `activity-${tripId}-${index + 1}`;
  let id = baseId;
  let suffix = 2;

  while (usedIds.has(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  usedIds.add(id);
  return id;
}

export function normalizeTripActivities(activities, trip) {
  if (!Array.isArray(activities)) return [];

  const usedIds = new Set();
  const usedOrders = new Map();
  const normalized = [];

  activities.forEach((activity, index) => {
    if (!isActivityRecord(activity)) return;

    const { day, time, ...fields } = activity;
    const legacyDate = Number.isInteger(day) && day > 0
      ? getDateForTripDay(trip?.startDate, day)
      : null;
    const date = isValidTripDate(fields.date) ? fields.date : legacyDate;
    const dateKey = date ?? '';
    const dateOrders = usedOrders.get(dateKey) ?? new Set();
    const requestedOrder = fields.order;
    let order = Number.isFinite(requestedOrder) && requestedOrder >= 0
      ? requestedOrder
      : 0;

    while (dateOrders.has(order)) {
      order = Number.isInteger(order) ? order + 1 : Math.ceil(order);
    }

    dateOrders.add(order);
    usedOrders.set(dateKey, dateOrders);

    const startTime = fields.startTime === undefined ? time : fields.startTime;
    normalized.push({
      ...fields,
      id: uniqueActivityId(activity, trip, index, usedIds),
      date,
      title: typeof fields.title === 'string' ? fields.title : '',
      ...(startTime !== undefined && { startTime }),
      order,
    });
  });

  return normalized;
}

export function normalizeTripActivitiesFromTrip(trip) {
  return normalizeTripActivities(trip?.activities, trip);
}

export function sortActivities(activities) {
  if (!Array.isArray(activities)) return [];

  return activities
    .map((activity, index) => ({ activity, index }))
    .filter(({ activity }) => isActivityRecord(activity))
    .sort((left, right) => {
      const a = left.activity;
      const b = right.activity;
      const dateOrder = String(a.date ?? '').localeCompare(String(b.date ?? ''));
      if (dateOrder !== 0) return dateOrder;

      const orderA = Number.isFinite(a.order) ? a.order : Number.POSITIVE_INFINITY;
      const orderB = Number.isFinite(b.order) ? b.order : Number.POSITIVE_INFINITY;
      if (orderA !== orderB) return orderA - orderB;

      const timeA = isValidActivityTime(a.startTime) ? a.startTime : '99:99';
      const timeB = isValidActivityTime(b.startTime) ? b.startTime : '99:99';
      if (timeA !== timeB) return timeA.localeCompare(timeB);
      return left.index - right.index;
    })
    .map(({ activity }) => activity);
}

export function groupActivitiesByDate(activities, trip) {
  const normalized = trip
    ? normalizeTripActivities(activities, trip)
    : (Array.isArray(activities) ? activities.filter(isActivityRecord) : []);
  const groups = {};

  sortActivities(normalized).forEach((activity) => {
    const date = isValidTripDate(activity.date) ? activity.date : 'unscheduled';
    if (!groups[date]) groups[date] = [];
    groups[date].push(activity);
  });

  return groups;
}

export function isValidActivityTime(value) {
  if (typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return false;
  return true;
}

export function isActivityDateInTrip(activity, trip, startDate = trip?.startDate, endDate = trip?.endDate) {
  if (
    !isValidTripDate(activity?.date)
    || !isValidTripDate(startDate)
    || !isValidTripDate(endDate)
    || endDate < startDate
  ) {
    return false;
  }

  return activity.date >= startDate && activity.date <= endDate;
}

export function getOutOfRangeActivities(trip, startDate, endDate) {
  const nextStartDate = startDate ?? trip?.startDate;
  const nextEndDate = endDate ?? trip?.endDate;
  return normalizeTripActivitiesFromTrip(trip)
    .filter((activity) => !isActivityDateInTrip(activity, trip, nextStartDate, nextEndDate));
}

export function detectActivityOverlaps(activities) {
  if (!Array.isArray(activities)) return [];

  const scheduled = activities.filter((activity) => (
    isActivityRecord(activity)
    && isValidTripDate(activity.date)
    && isValidActivityTime(activity.startTime)
    && isValidActivityTime(activity.endTime)
    && activity.endTime > activity.startTime
  ));
  const overlaps = [];

  for (let firstIndex = 0; firstIndex < scheduled.length; firstIndex += 1) {
    const first = scheduled[firstIndex];
    for (let secondIndex = firstIndex + 1; secondIndex < scheduled.length; secondIndex += 1) {
      const second = scheduled[secondIndex];
      if (
        first.date === second.date
        && first.startTime < second.endTime
        && second.startTime < first.endTime
      ) {
        overlaps.push({
          date: first.date,
          firstId: first.id,
          secondId: second.id,
        });
      }
    }
  }

  return overlaps;
}

export function isValidActivityOrder(activities) {
  if (!Array.isArray(activities)) return false;

  const seenOrders = new Map();
  for (const activity of activities) {
    if (!isActivityRecord(activity) || !Number.isFinite(activity.order) || activity.order < 0) {
      return false;
    }

    const date = isValidTripDate(activity.date) ? activity.date : 'unscheduled';
    const orders = seenOrders.get(date) ?? new Set();
    if (orders.has(activity.order)) return false;
    orders.add(activity.order);
    seenOrders.set(date, orders);
  }

  return true;
}

export function validateActivitySchedule(activity, trip, otherActivities = []) {
  const errors = [];

  if (!isActivityDateInTrip(activity, trip)) {
    errors.push({ field: 'date', message: 'Activity date must be within the trip dates.' });
  }
  if (activity.startTime !== undefined && activity.startTime !== '' && !isValidActivityTime(activity.startTime)) {
    errors.push({ field: 'startTime', message: 'Start time must use HH:mm format.' });
  }
  if (activity.endTime !== undefined && activity.endTime !== '' && !isValidActivityTime(activity.endTime)) {
    errors.push({ field: 'endTime', message: 'End time must use HH:mm format.' });
  }
  if (
    isValidActivityTime(activity.startTime)
    && isValidActivityTime(activity.endTime)
    && activity.endTime <= activity.startTime
  ) {
    errors.push({ field: 'endTime', message: 'End time must be after start time.' });
  }

  const overlaps = detectActivityOverlaps([
    activity,
    ...(Array.isArray(otherActivities)
      ? otherActivities.filter((other) => other?.id !== activity.id)
      : []),
  ]);
  if (overlaps.length > 0) {
    errors.push({ field: 'startTime', message: 'This activity overlaps another scheduled activity.' });
  }

  return errors;
}

export function addActivityToTrip(trip, activity) {
  const existingActivities = normalizeTripActivitiesFromTrip(trip);
  const normalizedActivity = normalizeTripActivities([activity], trip)[0];
  if (!normalizedActivity) {
    return { success: false, errors: [{ field: 'activity', message: 'Activity data is invalid.' }] };
  }

  if (existingActivities.some((item) => item.id === normalizedActivity.id)) {
    return { success: false, errors: [{ field: 'id', message: 'Activity ID must be unique within its trip.' }] };
  }

  if (activity.order === undefined || !Number.isFinite(activity.order) || activity.order < 0) {
    const sameDay = existingActivities.filter((item) => item.date === normalizedActivity.date);
    normalizedActivity.order = sameDay.reduce((highest, item) => Math.max(highest, item.order), -1) + 1;
  }

  const errors = validateActivitySchedule(normalizedActivity, trip, existingActivities);
  if (errors.length > 0) return { success: false, errors };

  const activities = sortActivities([...existingActivities, normalizedActivity]);
  return {
    success: true,
    activity: normalizedActivity,
    trip: { ...trip, activities },
  };
}

export function updateActivityInTrip(trip, activityId, updates) {
  const currentActivities = normalizeTripActivitiesFromTrip(trip);
  const current = currentActivities.find((activity) => activity.id === activityId);
  if (!current) {
    return { success: false, errors: [{ field: 'id', message: 'Activity was not found.' }] };
  }

  const nextRaw = currentActivities.map((activity) => (
    activity.id === activityId
      ? { ...activity, ...updates, id: current.id }
      : activity
  ));
  const activities = normalizeTripActivities(nextRaw, trip);
  const updated = activities.find((activity) => activity.id === activityId);
  const otherActivities = activities.filter((activity) => activity.id !== activityId);
  const errors = validateActivitySchedule(updated, trip, otherActivities);

  if (errors.length > 0) return { success: false, errors };

  return {
    success: true,
    activity: updated,
    trip: { ...trip, activities: sortActivities(activities) },
  };
}

export function deleteActivityFromTrip(trip, activityId) {
  const activities = normalizeTripActivitiesFromTrip(trip);
  if (!activities.some((activity) => activity.id === activityId)) {
    return { success: false, errors: [{ field: 'id', message: 'Activity was not found.' }] };
  }

  return {
    success: true,
    trip: {
      ...trip,
      activities: activities.filter((activity) => activity.id !== activityId),
    },
  };
}

export function reorderActivitiesInTrip(trip, date, activityIds) {
  const activities = normalizeTripActivitiesFromTrip(trip);
  const dayActivities = activities.filter((activity) => activity.date === date);
  const uniqueIds = Array.isArray(activityIds) ? new Set(activityIds) : new Set();
  const matchesDay = (
    Array.isArray(activityIds)
    && uniqueIds.size === activityIds.length
    && activityIds.length === dayActivities.length
    && dayActivities.every((activity) => uniqueIds.has(activity.id))
  );

  if (!isValidTripDate(date) || !matchesDay) {
    return {
      success: false,
      errors: [{ field: 'order', message: 'Activities can only be reordered within the same day.' }],
    };
  }

  const orderById = new Map(activityIds.map((id, index) => [id, index]));
  const reordered = activities.map((activity) => (
    activity.date === date
      ? { ...activity, order: orderById.get(activity.id) }
      : activity
  ));

  if (!isValidActivityOrder(reordered)) {
    return { success: false, errors: [{ field: 'order', message: 'Activity order must be unique within each day.' }] };
  }

  return { success: true, trip: { ...trip, activities: sortActivities(reordered) } };
}

export function formatTripDateRange(startDate, endDate) {
  if (
    !isValidTripDate(startDate)
    || !isValidTripDate(endDate)
    || endDate <= startDate
  ) {
    return 'Dates to be confirmed';
  }

  const formatter = new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  });
  const start = new Date(`${startDate}T00:00:00.000Z`);
  const end = new Date(`${endDate}T00:00:00.000Z`);

  if (start.getUTCFullYear() === end.getUTCFullYear()) {
    const startText = new Intl.DateTimeFormat('en', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(start);
    return `${startText} – ${formatter.format(end)}`;
  }

  return `${formatter.format(start)} – ${formatter.format(end)}`;
}

export function getTripStatus(trip, now = new Date()) {
  if (
    !isValidTripDate(trip.startDate)
    || !isValidTripDate(trip.endDate)
    || trip.endDate <= trip.startDate
  ) {
    return 'dates-to-confirm';
  }

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');

  if (trip.endDate < today) return 'past';
  if (trip.startDate > today) return 'upcoming';
  return 'in-progress';
}
