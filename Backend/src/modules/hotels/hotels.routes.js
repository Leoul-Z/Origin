import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { getAvailability, getHotel, getHotels } from "./hotels.controller.js";
import {
  availabilityQuerySchema,
  hotelIdParamSchema,
  listHotelsQuerySchema,
} from "./hotels.schema.js";

export const hotelsRouter = Router();

hotelsRouter.get("/", validate(listHotelsQuerySchema, "query"), getHotels);
hotelsRouter.get("/:id", validate(hotelIdParamSchema, "params"), getHotel);
hotelsRouter.get(
  "/:id/availability",
  validate(hotelIdParamSchema, "params"),
  validate(availabilityQuerySchema, "query"),
  getAvailability,
);
