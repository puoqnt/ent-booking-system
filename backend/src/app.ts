import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";

import doctorRoutes from "./modules/doctor/doctor.routes";
import authRouter from "./modules/auth/auth.routes";
import userRoutes from "./modules/user/user.routes";
import staffRoutes from "./modules/staff/staff.routes";
import timeslotRoutes from "./modules/timeslot/timeslot.routes";
import patientRoutes from "./modules/patient/patient.routes";
import appointmentRoutes from "./modules/appointment/appointment.routes";
import scheduleRoutes from "./modules/schedule/schedule.routes";
import medicalRecordRoutes from "./modules/medical-record/medical-record.routes";
import notificationRoutes from "./modules/notification/notification.routes";
import { authMiddleware } from "./common/middlewares/auth.middleware";
import { errorHandler } from "./common/middlewares/error.middleware";
import { swaggerSpec } from "./config/swagger.config";
import paymentRoutes from "./modules/payment/payment.routes";
import { startPaymentExpiryJob } from "./modules/payment/payment.cron";

const app = express();
app.use(express.json());


// Khởi động cron job dọn dẹp Payment PENDING hết hạn
startPaymentExpiryJob();

// Security & parsing middleware
// Helmet must allow inline styles/scripts for Swagger UI
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
}));
app.use(cookieParser());

// Swagger UI (/api-docs)
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customSiteTitle: "ENT Booking API Docs",
    swaggerOptions: {
      persistAuthorization: true, // Giữ token sau khi refresh
      docExpansion: "none", // Mặc định thu gọn tất cả
      filter: true, // Cho phép tìm kiếm endpoint
      tryItOutEnabled: true, // Cho phép test trực tiếp
    },
  }),
);


app.use(authMiddleware);

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/timeslots", timeslotRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/notifications", notificationRoutes);

// Global error handler — must be last
app.use(errorHandler);

export default app;
