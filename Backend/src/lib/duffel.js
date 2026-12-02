import { env } from "../config/env.js";
import { AppError } from "./errors.js";

const DUFFEL_BASE_URL = "https://api.duffel.com";
const DUFFEL_VERSION = "v2";

async function duffelRequest(path, { method = "GET", body } = {}) {
  if (!env.DUFFEL_ACCESS_TOKEN) {
    throw new AppError(503, "Flight service is not configured");
  }

  const response = await fetch(`${DUFFEL_BASE_URL}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env.DUFFEL_ACCESS_TOKEN}`,
      "Duffel-Version": DUFFEL_VERSION,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    ...(body !== undefined ? { body: JSON.stringify({ data: body }) } : {}),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const firstError = payload?.errors?.[0];
    const message =
      firstError?.message ||
      firstError?.title ||
      `Duffel request failed with status ${response.status}`;
    throw new AppError(response.status >= 500 ? 502 : response.status, message);
  }

  return payload?.data;
}

export async function createOfferRequest({
  slices,
  passengers,
  cabinClass = "economy",
}) {
  return duffelRequest("/air/offer_requests?return_offers=true", {
    method: "POST",
    body: {
      slices,
      passengers,
      cabin_class: cabinClass,
    },
  });
}

export async function getOffer(offerId) {
  return duffelRequest(`/air/offers/${encodeURIComponent(offerId)}`);
}

export async function createOrder({ offerId, passengers, amount, currency }) {
  return duffelRequest("/air/orders", {
    method: "POST",
    body: {
      type: "instant",
      selected_offers: [offerId],
      passengers,
      payments: [
        {
          type: "balance",
          amount,
          currency,
        },
      ],
    },
  });
}
