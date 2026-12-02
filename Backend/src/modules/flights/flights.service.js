import { createOfferRequest } from "../../lib/duffel.js";

function mapSegment(segment) {
  return {
    id: segment.id,
    origin: segment.origin?.iata_code ?? null,
    originName: segment.origin?.name ?? null,
    destination: segment.destination?.iata_code ?? null,
    destinationName: segment.destination?.name ?? null,
    departingAt: segment.departing_at,
    arrivingAt: segment.arriving_at,
    duration: segment.duration ?? null,
    carrier: segment.operating_carrier?.name ?? segment.marketing_carrier?.name ?? null,
    carrierCode:
      segment.operating_carrier?.iata_code ?? segment.marketing_carrier?.iata_code ?? null,
    flightNumber: segment.operating_carrier_flight_number ?? segment.marketing_carrier_flight_number ?? null,
  };
}

function mapOffer(offer, tripType) {
  return {
    id: offer.id,
    tripType,
    totalAmount: Math.round(Number(offer.total_amount) * 100),
    totalCurrency: offer.total_currency,
    expiresAt: offer.expires_at,
    owner: {
      name: offer.owner?.name ?? null,
      iataCode: offer.owner?.iata_code ?? null,
      logoSymbolUrl: offer.owner?.logo_symbol_url ?? null,
    },
    slices: (offer.slices ?? []).map((slice) => ({
      id: slice.id,
      origin: slice.origin?.iata_code ?? null,
      destination: slice.destination?.iata_code ?? null,
      duration: slice.duration ?? null,
      segments: (slice.segments ?? []).map(mapSegment),
    })),
  };
}

export async function searchFlights({
  origin,
  destination,
  departureDate,
  returnDate,
  tripType,
  passengers,
  cabinClass,
}) {
  const resolvedTripType = tripType ?? (returnDate ? "ROUND_TRIP" : "ONE_WAY");

  const slices = [
    {
      origin,
      destination,
      departure_date: departureDate,
    },
  ];

  if (resolvedTripType === "ROUND_TRIP" && returnDate) {
    slices.push({
      origin: destination,
      destination: origin,
      departure_date: returnDate,
    });
  }

  const passengerList = Array.from({ length: passengers }, () => ({
    type: "adult",
  }));

  const offerRequest = await createOfferRequest({
    slices,
    passengers: passengerList,
    cabinClass,
  });

  const offers = (offerRequest?.offers ?? [])
    .map((offer) => mapOffer(offer, resolvedTripType))
    .sort((a, b) => a.totalAmount - b.totalAmount)
    .slice(0, 25);

  return {
    tripType: resolvedTripType,
    origin,
    destination,
    departureDate,
    ...(returnDate ? { returnDate } : {}),
    passengers,
    cabinClass,
    offers,
  };
}
