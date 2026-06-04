import db from "../config/db.js";

function toCsv(rows) {
  if (!rows.length) return "";

  const headers = Object.keys(rows[0]);
  const escape = (value) => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  };

  return [headers.join(","), ...rows.map((row) => headers.map((key) => escape(row[key])).join(","))].join("\n");
}

const reportSelect = `SELECT
  rr.reserveId,
  rr.reservation_date,
  rr.start_date,
  rr.end_date,
  rr.reservation_status
FROM reservation_rental rr`;

function reportQueryFor(req) {
  const params = [];
  let where = "";
  return {
    query: `${reportSelect}${where} ORDER BY rr.reservation_date DESC, rr.reserveId DESC`,
    params,
  };
}

export const getCustomerVehicleReservationReport = async (req, res) => {
  try {
    const { query, params } = reportQueryFor(req);
    const [rows] = await db.query(query, params);
    res.json({ generatedAt: new Date().toISOString(), rows });
  } catch (err) {
    res.status(500).json({ message: "Failed to generate report", error: err.message });
  }
};

export const exportCustomerVehicleReservationReportCsv = async (req, res) => {
  try {
    const { query, params } = reportQueryFor(req);
    const [rows] = await db.query(query, params);
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=customer_vehicle_reservation_report.csv");
    res.send(toCsv(rows));
  } catch (err) {
    res.status(500).json({ message: "Failed to export report", error: err.message });
  }
};
