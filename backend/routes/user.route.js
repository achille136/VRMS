import express from "express";
import { addUser, deleteUser, getUsers, updateUser } from "../controllers/user.controller.js";

const router = express.Router();

router.get("/", getUsers);
router.post("/", addUser);
router.put("/:userId", updateUser);
router.delete("/:userId", deleteUser);

export default router;
