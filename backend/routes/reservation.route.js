import express from "express";
import {
  addReservation,
  deleteReservation,
  getReservations,
  updateReservation,
} from "../controllers/reservation.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getReservations);
router.post("/", addReservation);
router.put("/:reserveId", requireAdmin, updateReservation);
router.delete("/:reserveId", requireAdmin, deleteReservation);

export default router;
