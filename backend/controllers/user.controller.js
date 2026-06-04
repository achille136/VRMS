import bcrypt from "bcryptjs";
import db from "../config/db.js";

export const getUsers = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT userId, username, gender, role FROM `user` ORDER BY userId DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users", error: err.message });
  }
};

export const addUser = async (req, res) => {
  try {
    const { username, password, gender, role } = req.body;
    if (!username || !password || !gender || !role) {
      return res.status(400).json({ message: "Username, password, gender, and role are required" });
    }

    if (!["male", "female"].includes(gender)) {
      return res.status(400).json({ message: "Gender must be male or female" });
    }

    if (!["admin", "customer"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or customer" });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query("INSERT INTO `user` (username, password, gender, role) VALUES (?, ?, ?, ?)", [
      username,
      hash,
      gender,
      role,
    ]);
    res.status(201).json({ message: "User created", userId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create user", error: err.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { username, password, gender, role } = req.body;
    if (!username || !gender || !role) {
      return res.status(400).json({ message: "Username, gender, and role are required" });
    }

    if (!["male", "female"].includes(gender)) {
      return res.status(400).json({ message: "Gender must be male or female" });
    }

    if (!["admin", "customer"].includes(role)) {
      return res.status(400).json({ message: "Role must be admin or customer" });
    }

    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await db.query("UPDATE `user` SET username=?, password=?, gender=?, role=? WHERE userId=?", [
        username,
        hash,
        gender,
        role,
        req.params.userId,
      ]);
    } else {
      await db.query("UPDATE `user` SET username=?, gender=?, role=? WHERE userId=?", [username, gender, role, req.params.userId]);
    }
    res.json({ message: "User updated" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update user", error: err.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await db.query("DELETE FROM `user` WHERE userId=?", [req.params.userId]);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete user", error: err.message });
  }
};
