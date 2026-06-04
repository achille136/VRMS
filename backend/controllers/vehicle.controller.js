import db from "../config/db.js";

function cleanNumber(value) {
  return value === "" || value === undefined || value === null ? 0 : Number(value);
}

export const getVehicles = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM vehicle ORDER BY vehicleId DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch vehicles", error: err.message });
  }
};

export const addVehicle = async (req, res) => {
  try {
    const { plate_number, brand, model, year, vehicle_type, purchase_price, status } = req.body;
    const [result] = await db.query(
      "INSERT INTO vehicle (plate_number, brand, model, year, vehicle_type, purchase_price, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [plate_number, brand, model, year, vehicle_type, cleanNumber(purchase_price), status || "Available"]
    );
    res.status(201).json({ message: "Vehicle created", vehicleId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: "Failed to create vehicle", error: err.message });
  }
};

export const updateVehicle = async (req, res) => {
  try {
    const { plate_number, brand, model, year, vehicle_type, purchase_price, status } = req.body;
    await db.query(
      "UPDATE vehicle SET plate_number=?, brand=?, model=?, year=?, vehicle_type=?, purchase_price=?, status=? WHERE vehicleId=?",
      [plate_number, brand, model, year, vehicle_type, cleanNumber(purchase_price), status, req.params.vehicleId]
    );
    res.json({ message: "Vehicle updated" });
  } catch (err) {
    res.status(500).json({ message: "Failed to update vehicle", error: err.message });
  }
};

export const deleteVehicle = async (req, res) => {
  try {
    await db.query("DELETE FROM vehicle WHERE vehicleId=?", [req.params.vehicleId]);
    res.json({ message: "Vehicle deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete vehicle", error: err.message });
  }
};
