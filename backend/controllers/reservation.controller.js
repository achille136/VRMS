import db from "../config/db.js";

export const getReservations = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM reservation_rental ORDER BY reserveId DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch reservations", error: err.message });
  }
};

export const addReservation = async (req, res) => {
  try {
    const { reservation_date, start_date, end_date, reservation_status } = req.body;
    if (!reservation_date || !start_date || !end_date) {
      return res.status(400).json({ message: "Reservation date, start date, and end date are required" });
    }

    const [result] = await db.query(
      `INSERT INTO reservation_rental
       (reservation_date, start_date, end_date, reservation_status)
       VALUES (?, ?, ?, ?)`,
      [
        reservation_date,
        start_date,
        end_date,
        reservation_status || "Reserved",
      ]
    );
    res.status(201).json({ message: "Reservation/rental created", reserveId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create reservation/rental", error: err.message });
  }
};

export const updateReservation = async (req, res) => {
  try {
    const { reservation_date, start_date, end_date, reservation_status } = req.body;
    const [result] = await db.query(
      `UPDATE reservation_rental
       SET reservation_date=?, start_date=?, end_date=?, reservation_status=?
       WHERE reserveId=?`,
      [reservation_date, start_date, end_date, reservation_status, req.params.reserveId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: "Reservation/rental not found" });
    res.json({ message: "Reservation/rental updated" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update reservation/rental", error: err.message });
  }
};

export const deleteReservation = async (req, res) => {
  try {
    const [result] = await db.query("DELETE FROM reservation_rental WHERE reserveId=?", [req.params.reserveId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: "Reservation/rental not found" });
    res.json({ message: "Reservation/rental deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete reservation/rental", error: err.message });
  }
};
