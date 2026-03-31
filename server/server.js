import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import ensureAdminUser from "./utils/seedAdmin.js";
import adminRoutes from "./routes/adminRoutes.js";
import startReminderScheduler from "./utils/reminderScheduler.js";
import notificationRoutes from "./routes/notificationRoutes.js";

dotenv.config();
connectDB().then(() => {
  ensureAdminUser();
  startReminderScheduler();
});

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

app.get("/", (req, res) => res.send("Smart Task Dependency Resolver API"));
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use("/admin", adminRoutes);
app.use("/notifications", notificationRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


