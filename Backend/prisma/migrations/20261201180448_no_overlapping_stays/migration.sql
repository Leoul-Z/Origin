CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "HotelReservation"
  ADD CONSTRAINT no_overlapping_stays
  EXCLUDE USING gist (
    "roomId" WITH =,
    daterange("checkIn", "checkOut", '[)') WITH &&
  ) WHERE (status IN ('PENDING', 'CONFIRMED'));
