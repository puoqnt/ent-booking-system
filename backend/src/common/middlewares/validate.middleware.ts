import { NextFunction, Request, Response } from "express";
import { ZodError, ZodSchema } from "zod";

export const validateData = (
  schema: ZodSchema,
  property: "body" | "query" | "params" = "body",
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Đối chiếu dữ liệu với dto
      const parsedData = schema.parse(req[property]);
      if (property === "query" || property === "params") {
        Object.keys(req[property]).forEach((key) => delete req[property][key]);
        Object.assign(req[property], parsedData);
      } else {
        req[property] = parsedData;
      }
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationError = error as ZodError<any>;
        return res.status(400).json({
          status: "error",
          message: "Dữ liệu không hợp lệ",
          errors: validationError.issues.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
      }
      next(error);
    }
  };
};
