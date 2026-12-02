export const categories = [
  { id: 'cultural', name: 'Culture & Heritage', icon: 'Landmark', guide: 'Historic neighborhoods' },
  { id: 'beach', name: 'Beach Escapes', icon: 'Waves', guide: 'Sun-soaked coastlines' },
  { id: 'food', name: 'Food & Wine', icon: 'UtensilsCrossed', guide: 'Local flavors' },
  { id: 'adventure', name: 'Adventure', icon: 'MapPinned', guide: 'Thrilling experiences' },
  { id: 'wellness', name: 'Wellness', icon: 'HeartPulse', guide: 'Restorative stays' },
  { id: 'romantic', name: 'Romantic Getaways', icon: 'Sparkles', guide: 'Thoughtful escapes' },
];

export const destinations = [
  {
    slug: 'kyoto',
    name: 'Kyoto',
    country: 'Japan',
    region: 'Asia',
    city: 'Kyoto',
    style: 'Cultural',
    category: 'culture',
    season: 'Spring',
    budget: '$$$',
    bestTime: 'March – May',
    dailyCost: 140,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [35.0116, 135.7681],
    overview:
      'A timeless city of temple gardens, lantern-lit lanes, and refined cuisine set against a dramatic seasonal backdrop.',
    attractions: ['Fushimi Inari', 'Arashiyama Bamboo Grove', 'Gion', 'Kiyomizu-dera'],
    activities: ['Tea ceremony lesson', 'Private garden walk', 'Kaiseki tasting menu'],
    travelNotes: 'Best for slow travel, culture, and design-led stays.',
    accent: '#F1D1A8',
  },
  {
    slug: 'bali',
    name: 'Ubud',
    country: 'Indonesia',
    region: 'Asia',
    city: 'Bali',
    style: 'Wellness',
    category: 'wellness',
    season: 'Dry season',
    budget: '$$',
    bestTime: 'April – October',
    dailyCost: 110,
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [-8.4095, 115.1889],
    overview:
      'A lush, spiritual escape surrounded by rice terraces, cliffside views, and restorative yoga experiences.',
    attractions: ['Ubud Palace', 'Campuhan Ridge', 'Tegalalang Rice Terrace', 'Bali Botanic Garden'],
    activities: ['Sunrise yoga', 'Spa ritual', 'Waterfall trek'],
    travelNotes: 'Perfect for slower days and wellness-focused itineraries.',
    accent: '#E0B96F',
  },
  {
    slug: 'lisbon',
    name: 'Lisbon',
    country: 'Portugal',
    region: 'Europe',
    city: 'Lisbon',
    style: 'Foodie',
    category: 'food',
    season: 'Autumn',
    budget: '$$',
    bestTime: 'September – November',
    dailyCost: 125,
    rating: 4.7,
    image:
      'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1505761671935-60b3a7427bad?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [38.7223, -9.1393],
    overview:
      'Golden stone streets, Atlantic sunsets, and a vibrant mix of music, seafood, and easygoing city energy.',
    attractions: ['Alfama', 'Belém Tower', 'Sintra Day Trip', 'Time Out Market'],
    activities: ['Pastel de nata tasting', 'Riverside sunset cruise', 'Fado night'],
    travelNotes: 'A city break with charm, warmth, and unforgettable food.',
    accent: '#D3A96A',
  },
  {
    slug: 'banff',
    name: 'Banff',
    country: 'Canada',
    region: 'North America',
    city: 'Banff',
    style: 'Adventure',
    category: 'adventure',
    season: 'Summer',
    budget: '$$$',
    bestTime: 'June – September',
    dailyCost: 180,
    rating: 4.9,
    image:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [51.1784, -115.5708],
    overview:
      'Mountain vistas, glacier-fed lakes, and alpine adventures framed by iconic Canadian wilderness.',
    attractions: ['Lake Louise', 'Bow Falls', 'Sulphur Mountain', 'Icefields Parkway'],
    activities: ['Lake canoe rental', 'Helicopter tour', 'Alpine hike'],
    travelNotes: 'High-caliber adventure with big views and strong outdoor energy.',
    accent: '#7FC2B9',
  },
  {
    slug: 'amalfi',
    name: 'Amalfi Coast',
    country: 'Italy',
    region: 'Europe',
    city: 'Positano',
    style: 'Romantic',
    category: 'romantic',
    season: 'Late spring',
    budget: '$$$',
    bestTime: 'May – June',
    dailyCost: 210,
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [40.628, 14.485],
    overview:
      'Cliffside villages, turquoise coves, and romantic terraces shaped by sunlit Mediterranean sea views.',
    attractions: ['Positano', 'Ravello', 'Piazza dei Mori', 'Grotta dello Smeraldo'],
    activities: ['Private boat day', 'Sunset dining', 'Coastal promenade walk'],
    travelNotes: 'Elegant, light-filled, and effortlessly romantic for special trips.',
    accent: '#92C9DB',
  },
  {
    slug: 'capetown',
    name: 'Cape Town',
    country: 'South Africa',
    region: 'Africa',
    city: 'Cape Town',
    style: 'Adventure',
    category: 'adventure',
    season: 'Summer',
    budget: '$$',
    bestTime: 'December – February',
    dailyCost: 135,
    rating: 4.6,
    image:
      'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1529528070131-eda9f3e90919?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1602367381755-effb73319501?auto=format&fit=crop&w=900&q=80',
    ],
    coordinates: [-33.9249, 18.4241],
    overview:
      'A dramatic mix of ocean, mountain, and city culture with world-class wine and spectacular viewpoints.',
    attractions: ['Table Mountain', 'Cape Winelands', 'V&A Waterfront', 'Boulders Beach'],
    activities: ['Shoreline hike', 'Wine safari', 'Surf lesson'],
    travelNotes: 'Best for active travelers who want nature with a strong city pulse.',
    accent: '#E8A887',
  },
];

export const featuredExperiences = [
  'Private market walk in Marrakech',
  'Scenic rail journey through Switzerland',
  'Sunrise hike in Patagonia',
  'Guided island-hopping in Greece',
  'Boutique vineyard stay in Tuscany',
];

export const tripIdeas = [
  { title: 'Silk Road Stories', period: '8 days', destination: 'Kyoto + Osaka' },
  { title: 'Coastal Calm', period: '6 days', destination: 'Amalfi Coast' },
  { title: 'Mountain Air', period: '5 days', destination: 'Banff' },
];

export const seasonalHighlights = [
  { title: 'Cherry blossom escapes', season: 'Spring' },
  { title: 'Mediterranean coastlines', season: 'Summer' },
  { title: 'Autumn city culture', season: 'Fall' },
];

export const defaultTrips = [
  {
    id: 'trip-kyoto-spring',
    name: 'Kyoto Slow Travel',
    destination: 'Kyoto',
    slug: 'kyoto',
    startDate: '2026-04-12',
    endDate: '2026-04-18',
    travelers: 2,
    notes: 'Archive temple visits, tea rooms, and scenic neighborhoods.',
    activities: [
      { id: 'a1', day: 1, title: 'Fushimi Inari shrine walk', time: '08:00', notes: 'Early start for fewer crowds.' },
      { id: 'a2', day: 1, title: 'Kaiseki dinner', time: '19:30', notes: 'Try a seasonal tasting menu.' },
      { id: 'a3', day: 2, title: 'Arashiyama bamboo stroll', time: '09:00', notes: 'Keep the pace relaxed.' },
    ],
  },
  {
    id: 'trip-bali',
    name: 'Bali Reset',
    destination: 'Ubud',
    slug: 'bali',
    startDate: '2026-06-04',
    endDate: '2026-06-10',
    travelers: 2,
    notes: 'Wellness and nature with yoga mornings and scenic afternoons.',
    activities: [
      { id: 'b1', day: 1, title: 'Sunrise yoga', time: '06:30', notes: 'Settle in with a guided flow.' },
      { id: 'b2', day: 2, title: 'Rice terrace walk', time: '11:00', notes: 'Bring water and a camera.' },
    ],
  },
];

export const budgetTemplate = {
  totalBudget: 5400,
  accommodation: 1800,
  food: 900,
  transport: 1100,
  activities: 850,
  misc: 400,
};

export const originalProfile = {
  name: 'Alicia Harrow',
  email: 'alicia@waypoint.com',
  location: 'Lisbon, Portugal',
  currency: 'USD',
  theme: 'light',
  travelStyles: ['Culture', 'Foodie', 'Wellness'],
};
