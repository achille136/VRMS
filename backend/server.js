import express from "express";
import cors from "cors";
import session from "express-session";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.route.js";
import customerRoutes from "./routes/customer.route.js";
import vehicleRoutes from "./routes/vehicle.route.js";
import reservationRoutes from "./routes/reservation.route.js";
import userRoutes from "./routes/user.route.js";
import reportRoutes from "./routes/report.route.js";
import { requireAdmin, requireAuth } from "./middleware/auth.middleware.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8003;
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const allowedOrigins = new Set([clientOrigin, "http://localhost:5173", "http://127.0.0.1:5173"]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());
app.use(
  session({
    name: "vrs.sid",
    secret: process.env.SESSION_SECRET || "change-this-vrs-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 1000 * 60 * 60 * 8,
    },
  })
);

app.get("/", (req, res) => {
  res.json({ message: "VRS API is running" });
});

app.use("/auth", authRoutes);
app.use("/customers", requireAuth, customerRoutes);
app.use("/vehicles", requireAuth, vehicleRoutes);
app.use("/reservations", requireAuth, reservationRoutes);
app.use("/users", requireAdmin, userRoutes);
app.use("/reports", requireAdmin, reportRoutes);

app.listen(PORT, () => {
  console.log(`VRS API running on http://localhost:${PORT}`);
});
