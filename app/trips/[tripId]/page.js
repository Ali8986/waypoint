import { TripItinerary } from '@/components/TripItinerary';

export default async function TripItineraryPage({ params }) {
  const { tripId } = await params;
  return <TripItinerary tripId={tripId} />;
}
