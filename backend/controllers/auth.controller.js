import bcrypt from "bcryptjs";
import db from "../config/db.js";

export const getSessionUser = (req, res) => {
  if (!req.session.user) return res.status(401).json({ message: "Not authenticated" });
  res.json({ user: req.session.user });
};

export const registerUser = async (req, res) => {
  const { username, password, gender, full_name, national_ID, phone, email, address, vehicleId } = req.body;
  if (!username || !password || !gender || !full_name || !national_ID || !phone) {
    return res.status(400).json({ message: "Username, password, gender, full name, national ID, and phone are required" });
  }

  if (!["male", "female"].includes(gender)) {
    return res.status(400).json({ message: "Gender must be male or female" });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const hash = await bcrypt.hash(password, 10);
    const [userResult] = await connection.query("INSERT INTO `user` (username, password, gender, role) VALUES (?, ?, ?, 'customer')", [
      username,
      hash,
      gender,
    ]);
    const [customerResult] = await connection.query(
      "INSERT INTO customer (full_name, national_ID, phone, email, address, vehicleId) VALUES (?, ?, ?, ?, ?, ?)",
      [full_name, national_ID, phone, email || null, address || null, vehicleId || null]
    );
    await connection.commit();

    res.status(201).json({ message: "Customer account created", userId: userResult.insertId, customerId: customerResult.insertId });
  } catch (err) {
    await connection.rollback();
    if (err.code === "ER_DUP_ENTRY") {
      const detail = err.sqlMessage || "";
      let field = "value";
      if (detail.includes("username")) field = "username";
      if (detail.includes("national_ID")) field = "national ID";
      if (detail.includes("email")) field = "email";
      return res.status(409).json({ message: `That ${field} is already registered` });
    }

    res.status(500).json({ message: "Failed to create customer account", error: err.message });
  } finally {
    connection.release();
  }
};

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await db.query("SELECT * FROM `user` WHERE username = ?", [username]);
    const user = rows[0];
    if (!user) return res.status(401).json({ message: "Invalid username or password" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid username or password" });

    req.session.user = { userId: user.userId, username: user.username, gender: user.gender, role: user.role };
    res.json({ message: "Logged in", user: req.session.user });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

export const logoutUser = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("vrs.sid");
    res.json({ message: "Logged out" });
  });
};
