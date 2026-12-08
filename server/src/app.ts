import cors from "cors";
import express, { type ErrorRequestHandler } from "express";

const allowedOrigins = (process.env.FRONTEND_ORIGINS ?? "http://localhost:4321")
  .split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);

export const app = express();

app.disable("x-powered-by");
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

app.get(["/", "/health", "/api/health"], (_request, response) => {
  response.json({
    status: "ok",
    service: "acamms-lodge-api",
    timestamp: new Date().toISOString(),
  });
});

app.use((_request, response) => {
  response.status(404).json({
    success: false,
    message: "Endpoint not found",
  });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  console.error("Unhandled API error:", error);
  response.status(500).json({
    success: false,
    message: "An unexpected server error occurred",
  });
};

app.use(errorHandler);
