import db from "../config/db.js";

export const getCustomers = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, v.plate_number
       FROM customer c
       LEFT JOIN vehicle v ON c.vehicleId = v.vehicleId
       ORDER BY c.customerId DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch customers", error: err.message });
  }
};

export const addCustomer = async (req, res) => {
  try {
    const { full_name, national_ID, phone, email, address, vehicleId } = req.body;
    if (!full_name || !national_ID || !phone) {
      return res.status(400).json({ message: "Full name, national ID, and phone are required" });
    }

    const [result] = await db.query(
      "INSERT INTO customer (full_name, national_ID, phone, email, address, vehicleId) VALUES (?, ?, ?, ?, ?, ?)",
      [full_name, national_ID, phone, email || null, address || null, vehicleId || null]
    );
    res.status(201).json({ message: "Customer created", customerId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create customer", error: err.message });
  }
};

export const updateCustomer = async (req, res) => {
  try {
    const { full_name, national_ID, phone, email, address, vehicleId } = req.body;
    const [result] = await db.query(
      "UPDATE customer SET full_name=?, national_ID=?, phone=?, email=?, address=?, vehicleId=? WHERE customerId=?",
      [full_name, national_ID, phone, email || null, address || null, vehicleId || null, req.params.customerId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Customer not found" });
    res.json({ message: "Customer updated" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update customer", error: err.message });
  }
};

export const deleteCustomer = async (req, res) => {
  try {
    if (req.session.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    await db.query("DELETE FROM customer WHERE customerId=?", [req.params.customerId]);
    res.json({ message: "Customer deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete customer", error: err.message });
  }
};
