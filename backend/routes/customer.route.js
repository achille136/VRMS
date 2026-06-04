import express from "express";
import { addCustomer, deleteCustomer, getCustomers, updateCustomer } from "../controllers/customer.controller.js";
import { requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getCustomers);
router.post("/", requireAdmin, addCustomer);
router.put("/:customerId", requireAdmin, updateCustomer);
router.delete("/:customerId", requireAdmin, deleteCustomer);

export default router;
