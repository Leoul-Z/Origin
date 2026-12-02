import { searchFlights } from "./flights.service.js";

export async function search(req, res, next) {
  try {
    const result = await searchFlights(req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}
