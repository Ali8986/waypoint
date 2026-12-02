const categoryBySlug = {
  kyoto: ['culture', 'cities', 'food'],
  bali: ['beaches', 'nature'],
  lisbon: ['culture', 'cities', 'food'],
  banff: ['adventure', 'nature'],
  amalfi: ['beaches', 'food'],
  capetown: ['adventure', 'beaches', 'nature', 'cities', 'food'],
};

export const exploreCategories = [
  { id: 'adventure', label: 'Adventure' },
  { id: 'beaches', label: 'Beaches' },
  { id: 'nature', label: 'Nature' },
  { id: 'culture', label: 'Culture' },
  { id: 'cities', label: 'Cities' },
  { id: 'food', label: 'Food & wine' },
];

export function filterAndSortDestinations(items, filters) {
  const search = filters.query.trim().toLowerCase();
  const matching = items.filter((destination) => {
    const searchable = [
      destination.name,
      destination.city,
      destination.country,
      destination.region,
      destination.style,
      destination.category,
      destination.season,
      destination.bestTime,
      destination.overview,
      destination.travelNotes,
      ...destination.attractions,
      ...destination.activities,
    ].join(' ').toLowerCase();

    const budgetMatches = filters.budget === 'all'
      || (filters.budget === 'under-125' && destination.dailyCost < 125)
      || (filters.budget === '125-175' && destination.dailyCost >= 125 && destination.dailyCost <= 175)
      || (filters.budget === 'over-175' && destination.dailyCost > 175);

    return (!search || searchable.includes(search))
      && (filters.category === 'all' || categoryBySlug[destination.slug]?.includes(filters.category))
      && (filters.style === 'all' || destination.style === filters.style)
      && (filters.season === 'all'
        || destination.season.toLowerCase() === filters.season
        || destination.bestTime.toLowerCase().includes(filters.season))
      && budgetMatches;
  });

  if (filters.sort === 'name') {
    matching.sort((a, b) => a.name.localeCompare(b.name));
  } else if (filters.sort === 'cost-low') {
    matching.sort((a, b) => a.dailyCost - b.dailyCost);
  } else if (filters.sort === 'cost-high') {
    matching.sort((a, b) => b.dailyCost - a.dailyCost);
  } else if (filters.sort === 'rating') {
    matching.sort((a, b) => b.rating - a.rating);
  }

  return matching;
}
