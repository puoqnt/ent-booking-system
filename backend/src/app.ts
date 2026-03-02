import express from "express";
import helmet from "helmet";
import cors from "cors";

const app = express();

// middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

export default app;
