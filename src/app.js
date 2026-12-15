import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import gymPlansRoutes from "./modules/gymPlans/gymPlans.routes.js";
import memberRoutes from "./modules/member/member.routes.js";
import feeRoutes from "./modules/fees/fees.routes.js"
import mealRoutes from "./modules/meal/meal.routes.js"
import staffRoutes from "./modules/user/user.routes.js"
import attendanceRoutes from "./modules/attendance/attendance.routes.js"
import profileRoutes from "./modules/profile/profile.routes.js"


dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files, e.g. http://localhost:5000/uploads/members/<filename>
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Test route
app.get("/", (req, res) => {
  res.send("Gym API is running");
});

// Routes
app.use("/api/GymPlans", gymPlansRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/meal",mealRoutes)
app.use("/api/staff",staffRoutes)
app.use("/api/attendance",attendanceRoutes)
app.use("/api/profile",profileRoutes)

// Error handler: must come after all the routes
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;

  res.status(statusCode).json({
    message: statusCode === 500 ? "Something went wrong" : err.message,
  });
});

// Database connection + server start
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
  });

export default app;