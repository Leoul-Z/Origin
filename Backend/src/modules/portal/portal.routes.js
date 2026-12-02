import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { listReservations, listRooms } from "./portal.controller.js";
import { portalReservationsQuerySchema } from "./portal.schema.js";

export const portalRouter = Router();

portalRouter.use(requireAuth, requireRole("HOTEL_ADMIN"));

portalRouter.get("/rooms", listRooms);
portalRouter.get(
  "/reservations",
  validate(portalReservationsQuerySchema, "query"),
  listReservations,
);
