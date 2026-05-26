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
import auditLogRoutes from "./modules/audit-log/audit-log.routes";
import categoryRoutes from "./modules/category/category.routes";
import medicineRoutes from "./modules/medicine/medicine.routes";
import sessionConfigRoutes from "./modules/session-config/session-config.routes";
import { startPaymentExpiryJob } from "./modules/payment/payment.cron";
import reportsRoutes from "./modules/reports/reports.routes";
import medicalServiceRoutes from "./modules/medical-service/medical-service.routes";
import "./common/workers/email.worker"; // Khởi động BullMQ email worker


const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Khởi động cron job dọn dẹp Payment PENDING hết hạn
startPaymentExpiryJob();

// Security & parsing middleware
// Helmet must allow inline styles/scripts for Swagger UI
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);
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

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date() });
});

app.use(authMiddleware);

// API Routes
app.use("/api/categories", categoryRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/medical-services", medicalServiceRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/audit-logs", auditLogRoutes);

app.use("/api/auth", authRouter);
app.use("/api/users", userRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/timeslots", timeslotRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/medical-records", medicalRecordRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/session-configs", sessionConfigRoutes);
app.use("/api/reports", reportsRoutes);

// Global error handler — must be last
app.use(errorHandler);

export default app;
