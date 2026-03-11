import { Router } from "express";
import { register, login } from "./auth.controller";
import { validateData } from "../../common/middlewares/validate.middleware";
import { registerDto, loginDto } from "./auth.dto";

const authRouter = Router();

authRouter.post("/register", validateData(registerDto), register);
authRouter.post("/login", validateData(loginDto), login);

export default authRouter;
