import express from "express";
import { getSessionUser, loginUser, logoutUser, registerUser } from "../controllers/auth.controller.js";

const router = express.Router();

router.get("/me", getSessionUser);
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);

export default router;
