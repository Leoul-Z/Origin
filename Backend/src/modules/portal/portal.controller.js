import { getPortalReservations, getPortalRooms } from "./portal.service.js";

export async function listRooms(req, res, next) {
  try {
    const result = await getPortalRooms(req.user);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

export async function listReservations(req, res, next) {
  try {
    const result = await getPortalReservations(req.user, req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}
