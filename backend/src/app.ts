import express from "express";
import helmet from "helmet";
import cors from "cors";
import doctorRoutes from "./modules/doctor/doctor.routes";
import authRouter from "./modules/auth/auth.routes";
const app = express();

// middleware
app.use(helmet()); //Bảo mật HTTP
app.use(cors()); //Frontend gọi API (FE và BE giao tiếp với nhau)
app.use(express.json()); //Parse body JSON

//routing
app.use("/api/doctors", doctorRoutes);
app.use("/api/auth", authRouter);
export default app;
