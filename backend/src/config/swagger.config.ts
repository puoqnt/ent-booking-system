import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "ENT Booking System API",
      version: "1.0.0",
      description:
        "REST API cho hệ thống đặt lịch khám Tai Mũi Họng. Tài liệu tự động từ JSDoc comments.",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT}`,
        description: "Development Server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Nhập JWT Token (lấy từ POST /api/auth/login)",
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: "Auth", description: "Đăng nhập / Đăng ký" },
      { name: "Users", description: "Quản lý tài khoản" },
      { name: "Staff", description: "Nhân viên (Lễ tân / Y tá / Dược sĩ)" },
      { name: "Doctors", description: "Hồ sơ bác sĩ" },
      { name: "Patients", description: "Hồ sơ bệnh nhân" },
      { name: "Timeslots", description: "Khung giờ khám" },
      { name: "Schedules", description: "Lịch làm việc bác sĩ" },
      { name: "Appointments", description: "Đặt lịch & quản lý ca khám" },
      { name: "Medical Records", description: "Bệnh án điện tử" },
      { name: "Notifications", description: "Thông báo hệ thống" },
    ],
  },
  // Quét toàn bộ file routes để đọc JSDoc @swagger
  apis: ["./src/modules/**/*.routes.ts", "./src/modules/**/*.dto.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
