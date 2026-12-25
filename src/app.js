import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import gymPlansRoutes from "./modules/gymPlans/gymPlans.routes.js";
import memberRoutes from "./modules/member/member.routes.js";
import feeRoutes from "./modules/fees/fees.routes.js";
import mealRoutes from "./modules/meal/meal.routes.js";
import attendanceRoutes from "./modules/attendance/attendance.routes.js";
import profileRoutes from "./modules/profile/profile.routes.js";
import memberPlanRoutes from "./modules/memberPlans/memberPlans.routes.js";
import { notFound, errorHandler } from "./common/middleware/error.middleware.js";
import bodyProgressRoutes from "./modules/bodyProgress/bodyProgress.routes.js";
import userRoutes from "./modules/user/user.routes.js";
import authRoutes from "./modules/auth/auth.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";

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
app.use("/api/gym-plans", gymPlansRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/meal", mealRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/member-plans", memberPlanRoutes);
app.use("/api/body-progress", bodyProgressRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes); // staff routes: /api/users/staff


app.use("/api/dashboard", dashboardRoutes);




// Must come after all the routes
app.use(notFound);
app.use(errorHandler);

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