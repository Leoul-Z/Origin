import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import { search } from "./flights.controller.js";
import { searchFlightsQuerySchema } from "./flights.schema.js";

export const flightsRouter = Router();

flightsRouter.get("/search", validate(searchFlightsQuerySchema, "query"), search);
