import {
  getHotelAvailability,
  getHotelById,
  listHotels,
} from "./hotels.service.js";

export async function getHotels(req, res, next) {
  try {
    const hotels = await listHotels(req.validatedQuery ?? req.query);
    return res.status(200).json({ hotels });
  } catch (err) {
    return next(err);
  }
}

export async function getHotel(req, res, next) {
  try {
    const hotel = await getHotelById(req.params.id);
    return res.status(200).json({ hotel });
  } catch (err) {
    return next(err);
  }
}

export async function getAvailability(req, res, next) {
  try {
    const availability = await getHotelAvailability(req.params.id, req.query);
    return res.status(200).json(availability);
  } catch (err) {
    return next(err);
  }
}
