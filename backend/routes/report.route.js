import express from "express";
import {
  exportCustomerVehicleReservationReportCsv,
  getCustomerVehicleReservationReport,
} from "../controllers/report.controller.js";

const router = express.Router();

router.get("/customer-vehicle-reservations", getCustomerVehicleReservationReport);
router.get("/customer-vehicle-reservations.csv", exportCustomerVehicleReservationReportCsv);

export default router;
