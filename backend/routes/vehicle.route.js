import express from "express";
import { addVehicle, deleteVehicle, getVehicles, updateVehicle } from "../controllers/vehicle.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getVehicles);
router.post("/", requireAdmin, addVehicle);
router.put("/:vehicleId", requireAdmin, updateVehicle);
router.delete("/:vehicleId", requireAdmin, deleteVehicle);

export default router;
